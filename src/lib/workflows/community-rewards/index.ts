import { createWorkflow } from "@lovable.dev/workflows-sdk";
import { z } from "zod";

const input = z.object({ kind: z.enum(["gift_rain", "weekly_draw"]) });
const communityRewardsV1 = createWorkflow({
  id: "community-rewards",
  version: "v1",
  description: "Awards demo balance prizes to active community accounts.",
  input,
}).handler(async (ctx) => {
  const awarded = await ctx.step(
    "award-demo-prizes",
    async () => {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data, error } = await supabaseAdmin.rpc("award_community_rewards", {
        kind: ctx.input.kind,
      });
      if (error) throw new Error(error.message);
      return data;
    },
    {
      meta: {
        title: "Award community prizes",
        description: `Awards demo balance to active, unflagged accounts that posted during the current UTC period.
- The daily Gift Rain chooses up to 19 recipients and awards $1 each.
- The weekly draw chooses one recipient and awards $100.
- Each person has one entry regardless of the number of posts.
- Never pays a period twice and sends winners a notification.
- Moves no real money.`,
      },
    },
  );
  return { awarded };
});

export const communityRewards = createWorkflow({
  id: "community-rewards",
  version: "v2",
  description: "Awards demo balance prizes to saved community draw entries.",
  input,
})
  .previousVersions([communityRewardsV1])
  .handler(async (ctx) => {
    const awarded = await ctx.step(
      "award-demo-prizes",
      async () => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.rpc("award_community_rewards", {
          kind: ctx.input.kind,
        });
        if (error) throw new Error(error.message);
        return data;
      },
      {
        meta: {
          title: "Award community prizes",
          description: `Awards demo balance to active, unflagged accounts with a saved entry for the current UTC period.
- The daily Gift Rain chooses up to 19 entrants and awards $1 each.
- The weekly draw chooses one entrant and awards $100.
- Each person can enter once per period on the Gift Rain page.
- Never pays a period twice and sends winners a notification.
- Moves no real money.`,
        },
      },
    );
    return { awarded };
  });
