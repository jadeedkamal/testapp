"use client";

import { useTransition } from "react";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DealFormDialog } from "@/components/deals/deal-form-dialog";
import { DeleteDealButton } from "@/components/deals/delete-deal-button";
import { updateDealStage } from "@/lib/actions/deals";
import { DEAL_STAGES, STAGE_LABELS } from "@/lib/deal-stages";
import { formatCurrency } from "@/lib/utils";
import type { Deal, Company, Contact } from "@/lib/supabase/types";
import { toast } from "sonner";

type Props = {
  deal: Deal & {
    company: Pick<Company, "id" | "name"> | null;
    contact: Pick<Contact, "id" | "first_name" | "last_name"> | null;
  };
  companies: Pick<Company, "id" | "name">[];
  contacts: Pick<Contact, "id" | "first_name" | "last_name">[];
};

export function DealCard({ deal, companies, contacts }: Props) {
  const [isPending, startTransition] = useTransition();

  function handleStageChange(stage: string | null) {
    if (!stage) return;
    startTransition(async () => {
      try {
        await updateDealStage(deal.id, stage as Deal["stage"]);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Something went wrong");
      }
    });
  }

  return (
    <Card className="flex flex-col gap-2 p-3">
      <div className="flex items-start justify-between gap-2">
        <DealFormDialog
          deal={deal}
          companies={companies}
          contacts={contacts}
          trigger={
            <button className="text-left text-sm font-medium hover:underline">
              {deal.title}
            </button>
          }
        />
        <DeleteDealButton id={deal.id} />
      </div>
      <p className="text-sm font-semibold text-foreground">
        {formatCurrency(Number(deal.value))}
      </p>
      {(deal.company || deal.contact) && (
        <p className="truncate text-xs text-muted-foreground">
          {deal.company?.name}
          {deal.company && deal.contact ? " · " : ""}
          {deal.contact
            ? `${deal.contact.first_name} ${deal.contact.last_name}`
            : ""}
        </p>
      )}
      <Select
        value={deal.stage}
        onValueChange={handleStageChange}
        disabled={isPending}
      >
        <SelectTrigger className="h-8 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {DEAL_STAGES.map((s) => (
            <SelectItem key={s} value={s}>
              {STAGE_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Card>
  );
}
