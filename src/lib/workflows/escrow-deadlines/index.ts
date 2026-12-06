import { createWorkflow } from "@lovable.dev/workflows-sdk";
import { z } from "zod";
async function processDeadline(orderId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("process_order_deadline", {
    target_order: orderId,
  });
  if (error) throw new Error(error.message);
  return data as { status: string; confirm_deadline: string | null };
}
async function readDeadline(orderId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("orders")
    .select("send_deadline")
    .eq("id", orderId)
    .single();
  if (error) throw new Error(error.message);
  return data.send_deadline;
}
const escrowDeadlinesV1 = createWorkflow({
  id: "escrow-deadlines",
  version: "v1",
  description:
    "Enforces the seller sending deadline and buyer confirmation deadline for one escrow order.",
  input: z.object({ orderId: z.string().uuid() }),
}).handler(async (ctx) => {
  const sendDeadline = await ctx.step("read-send-deadline", () => readDeadline(ctx.input.orderId), {
    meta: {
      title: "Read sending deadline",
      description: "Reads when the seller’s 24-hour sending window ends for this order.",
    },
  });
  await ctx.sleepUntil(new Date(sendDeadline).getTime(), {
    id: "wait-send-deadline",
    meta: { description: "Waits until the seller’s 24-hour sending window ends." },
  });
  const afterSend = await ctx.step(
    "process-send-deadline",
    () => processDeadline(ctx.input.orderId),
    {
      retry: { maxAttempts: 3, backoff: "exponential", baseMs: 1000 },
      meta: {
        title: "Refund unsent order",
        description: `Checks the order after the sending window.
- Refunds the full payment to the buyer’s spend-only balance when the seller has not marked it sent.
- Returns the item quantity to the listing after a refund.
- Leaves sent, disputed, confirmed or refunded orders unchanged.`,
      },
    },
  );
  if (afterSend.status === "sent" && afterSend.confirm_deadline) {
    await ctx.sleepUntil(new Date(afterSend.confirm_deadline).getTime(), {
      id: "wait-confirm-deadline",
      meta: {
        description: "Waits until the buyer’s 48-hour confirmation window ends.",
        branches: [{ id: "order-sent", description: "The seller marked the order as sent" }],
      },
    });
    await ctx.step("process-confirm-deadline", () => processDeadline(ctx.input.orderId), {
      retry: { maxAttempts: 3, backoff: "exponential", baseMs: 1000 },
      meta: {
        title: "Release confirmed payment",
        description: `Checks the order after the buyer’s confirmation window.
- Releases payment when the order is still sent and the buyer has not confirmed or disputed it.
- Keeps 10% as seller commission and pays the rest to the seller’s withdrawable balance.
- Keeps payouts for Steam games on hold for 7 days.`,
        branches: [{ id: "order-sent", description: "The seller marked the order as sent" }],
      },
    });
  }
  return { orderId: ctx.input.orderId };
});

async function readConfirmDeadline(orderId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("orders")
    .select("status,confirm_deadline")
    .eq("id", orderId)
    .single();
  if (error) throw new Error(error.message);
  const extended =
    data.status === "sent" && !!data.confirm_deadline && new Date(data.confirm_deadline).getTime() > Date.now();
  return { ...data, extended };
}
export const escrowDeadlines = createWorkflow({
  id: "escrow-deadlines",
  version: "v2",
  description:
    "Enforces the seller sending deadline and buyer confirmation deadline, including buyer extensions, for one escrow order.",
  input: z.object({ orderId: z.string().uuid() }),
})
  .previousVersions([escrowDeadlinesV1])
  .handler(async (ctx) => {
    const sendDeadline = await ctx.step("read-send-deadline", () => readDeadline(ctx.input.orderId), {
      meta: { title: "Read sending deadline", description: "Reads when the seller’s 24-hour sending window ends." },
    });
    await ctx.sleepUntil(new Date(sendDeadline).getTime(), {
      id: "wait-send-deadline",
      meta: { description: "Waits until the seller’s 24-hour sending window ends." },
    });
    let state = await ctx.step("process-send-deadline", () => processDeadline(ctx.input.orderId), {
      retry: { maxAttempts: 3, backoff: "exponential", baseMs: 1000 },
      meta: {
        title: "Refund unsent order",
        description: `Refunds the buyer when the seller has not marked the order sent; otherwise leaves it unchanged.`,
      },
    });
    // The buyer can extend up to 3 times, so check at most 4 confirmation deadlines.
    for (let round = 0; round < 4 && state.status === "sent" && state.confirm_deadline; round++) {
      await ctx.sleepUntil(new Date(state.confirm_deadline).getTime(), {
        id: `wait-confirm-deadline-${round}`,
        meta: { description: "Waits until the buyer’s current confirmation window ends (48 hours, plus any extensions)." },
      });
      const current = await ctx.step(`read-confirm-deadline-${round}`, () => readConfirmDeadline(ctx.input.orderId), {
        meta: { title: "Check for extension", description: "Reads whether the buyer extended the confirmation window." },
      });
      if (current.extended && current.confirm_deadline) {
        state = { status: current.status, confirm_deadline: current.confirm_deadline };
        continue;
      }
      state = await ctx.step(`process-confirm-deadline-${round}`, () => processDeadline(ctx.input.orderId), {
        retry: { maxAttempts: 3, backoff: "exponential", baseMs: 1000 },
        meta: {
          title: "Release confirmed payment",
          description: `Releases payment when the order is still sent after the confirmation window, keeping the 10% seller commission and the Steam 7-day hold.`,
        },
      });
    }
    return { orderId: ctx.input.orderId };
  });
