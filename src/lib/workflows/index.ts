import { registerWorkflows, defineSchedule, daily, weekly } from "@lovable.dev/workflows-sdk";
import { escrowDeadlines } from "./escrow-deadlines";
import { communityRewards } from "./community-rewards";
export default registerWorkflows({
  workflows: [escrowDeadlines, communityRewards],
  triggers: [
    defineSchedule({
      id: "daily-gift-rain",
      workflow: communityRewards,
      cadence: daily({ at: [23] }),
      timeZone: "UTC",
      input: { kind: "gift_rain" },
      enabled: true,
      overlapPolicy: "skip",
    }),
    defineSchedule({
      id: "weekly-community-draw",
      workflow: communityRewards,
      cadence: weekly({ on: ["sun"], at: [23] }),
      timeZone: "UTC",
      input: { kind: "weekly_draw" },
      enabled: true,
      overlapPolicy: "skip",
    }),
  ],
});
