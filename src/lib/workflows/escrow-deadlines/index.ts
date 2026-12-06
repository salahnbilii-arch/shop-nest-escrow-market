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
export const escrowDeadlines = createWorkflow({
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
