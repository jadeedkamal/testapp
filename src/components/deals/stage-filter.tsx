"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useTransition } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEAL_STAGES, STAGE_LABELS } from "@/lib/deal-stages";
import type { DealStage } from "@/lib/supabase/types";

const ALL = "all";

const STAGE_ITEMS: Record<string, string> = {
  [ALL]: "All stages",
  ...Object.fromEntries(
    DEAL_STAGES.map((stage) => [stage, STAGE_LABELS[stage]]),
  ),
};

export function StageFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const current = searchParams.get("stage") ?? ALL;

  function handleChange(value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== ALL) {
      params.set("stage", value);
    } else {
      params.delete("stage");
    }
    startTransition(() => {
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname);
    });
  }

  return (
    <Select
      value={current}
      onValueChange={handleChange}
      items={STAGE_ITEMS}
    >
      <SelectTrigger aria-label="Filter by stage">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All stages</SelectItem>
        {DEAL_STAGES.map((stage: DealStage) => (
          <SelectItem key={stage} value={stage}>
            {STAGE_LABELS[stage]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
