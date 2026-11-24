import type { DealStage } from "@/lib/supabase/types";

export const DEAL_STAGES: DealStage[] = [
  "new",
  "contacted",
  "proposal",
  "won",
  "lost",
];

export const STAGE_LABELS: Record<DealStage, string> = {
  new: "New",
  contacted: "Contacted",
  proposal: "Proposal",
  won: "Won",
  lost: "Lost",
};
