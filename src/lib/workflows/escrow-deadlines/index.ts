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
    let done = false;
    if (!done && state.status === "sent" && state.confirm_deadline) {
      await ctx.sleepUntil(new Date(state.confirm_deadline).getTime(), {
        id: "wait-confirm-deadline-0",
        meta: { description: "Waits until the buyer’s current confirmation window ends (48 hours, plus any extensions).", branches: [{ id: "confirm-round-0", description: "The order is still awaiting buyer confirmation (round 1)" }] },
      });
      const current0 = await ctx.step("read-confirm-deadline-0", () => readConfirmDeadline(ctx.input.orderId), {
        meta: { title: "Check for extension", description: "Reads whether the buyer extended the confirmation window.", branches: [{ id: "confirm-round-0", description: "The order is still awaiting buyer confirmation (round 1)" }] },
      });
      if (current0.extended && current0.confirm_deadline) {
        state = { status: current0.status, confirm_deadline: current0.confirm_deadline };
      } else {
        state = await ctx.step("process-confirm-deadline-0", () => processDeadline(ctx.input.orderId), {
          retry: { maxAttempts: 3, backoff: "exponential", baseMs: 1000 },
          meta: {
            title: "Release confirmed payment",
            description: `Releases payment when the order is still sent after the confirmation window, keeping the 10% seller commission and the Steam 7-day hold.`,
            branches: [{ id: "confirm-round-0", description: "The order is still awaiting buyer confirmation (round 1)" }, { id: "not-extended-0", description: "The buyer did not extend the window" }],
          },
        });
        done = true;
      }
    }
    if (!done && state.status === "sent" && state.confirm_deadline) {
      await ctx.sleepUntil(new Date(state.confirm_deadline).getTime(), {
        id: "wait-confirm-deadline-1",
        meta: { description: "Waits until the buyer’s current confirmation window ends (48 hours, plus any extensions).", branches: [{ id: "confirm-round-1", description: "The order is still awaiting buyer confirmation (round 2)" }] },
      });
      const current1 = await ctx.step("read-confirm-deadline-1", () => readConfirmDeadline(ctx.input.orderId), {
        meta: { title: "Check for extension", description: "Reads whether the buyer extended the confirmation window.", branches: [{ id: "confirm-round-1", description: "The order is still awaiting buyer confirmation (round 2)" }] },
      });
      if (current1.extended && current1.confirm_deadline) {
        state = { status: current1.status, confirm_deadline: current1.confirm_deadline };
      } else {
        state = await ctx.step("process-confirm-deadline-1", () => processDeadline(ctx.input.orderId), {
          retry: { maxAttempts: 3, backoff: "exponential", baseMs: 1000 },
          meta: {
            title: "Release confirmed payment",
            description: `Releases payment when the order is still sent after the confirmation window, keeping the 10% seller commission and the Steam 7-day hold.`,
            branches: [{ id: "confirm-round-1", description: "The order is still awaiting buyer confirmation (round 2)" }, { id: "not-extended-1", description: "The buyer did not extend the window" }],
          },
        });
        done = true;
      }
    }
    if (!done && state.status === "sent" && state.confirm_deadline) {
      await ctx.sleepUntil(new Date(state.confirm_deadline).getTime(), {
        id: "wait-confirm-deadline-2",
        meta: { description: "Waits until the buyer’s current confirmation window ends (48 hours, plus any extensions).", branches: [{ id: "confirm-round-2", description: "The order is still awaiting buyer confirmation (round 3)" }] },
      });
      const current2 = await ctx.step("read-confirm-deadline-2", () => readConfirmDeadline(ctx.input.orderId), {
        meta: { title: "Check for extension", description: "Reads whether the buyer extended the confirmation window.", branches: [{ id: "confirm-round-2", description: "The order is still awaiting buyer confirmation (round 3)" }] },
      });
      if (current2.extended && current2.confirm_deadline) {
        state = { status: current2.status, confirm_deadline: current2.confirm_deadline };
      } else {
        state = await ctx.step("process-confirm-deadline-2", () => processDeadline(ctx.input.orderId), {
          retry: { maxAttempts: 3, backoff: "exponential", baseMs: 1000 },
          meta: {
            title: "Release confirmed payment",
            description: `Releases payment when the order is still sent after the confirmation window, keeping the 10% seller commission and the Steam 7-day hold.`,
            branches: [{ id: "confirm-round-2", description: "The order is still awaiting buyer confirmation (round 3)" }, { id: "not-extended-2", description: "The buyer did not extend the window" }],
          },
        });
        done = true;
      }
    }
    if (!done && state.status === "sent" && state.confirm_deadline) {
      await ctx.sleepUntil(new Date(state.confirm_deadline).getTime(), {
        id: "wait-confirm-deadline-3",
        meta: { description: "Waits until the buyer’s current confirmation window ends (48 hours, plus any extensions).", branches: [{ id: "confirm-round-3", description: "The order is still awaiting buyer confirmation (round 4)" }] },
      });
      const current3 = await ctx.step("read-confirm-deadline-3", () => readConfirmDeadline(ctx.input.orderId), {
        meta: { title: "Check for extension", description: "Reads whether the buyer extended the confirmation window.", branches: [{ id: "confirm-round-3", description: "The order is still awaiting buyer confirmation (round 4)" }] },
      });
      if (current3.extended && current3.confirm_deadline) {
        state = { status: current3.status, confirm_deadline: current3.confirm_deadline };
      } else {
        state = await ctx.step("process-confirm-deadline-3", () => processDeadline(ctx.input.orderId), {
          retry: { maxAttempts: 3, backoff: "exponential", baseMs: 1000 },
          meta: {
            title: "Release confirmed payment",
            description: `Releases payment when the order is still sent after the confirmation window, keeping the 10% seller commission and the Steam 7-day hold.`,
            branches: [{ id: "confirm-round-3", description: "The order is still awaiting buyer confirmation (round 4)" }, { id: "not-extended-3", description: "The buyer did not extend the window" }],
          },
        });
        done = true;
      }
    }
    return { orderId: ctx.input.orderId };
  });
