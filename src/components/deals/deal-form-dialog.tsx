"use client";

import { useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createDeal, updateDeal } from "@/lib/actions/deals";
import type { Deal, Company, Contact } from "@/lib/supabase/types";
import { DEAL_STAGES, STAGE_LABELS } from "@/lib/deal-stages";
import { toast } from "sonner";
import { Plus } from "lucide-react";

type Props = {
  deal?: Deal;
  companies: Pick<Company, "id" | "name">[];
  contacts: Pick<Contact, "id" | "first_name" | "last_name">[];
  trigger?: React.ReactElement;
  defaultStage?: Deal["stage"];
};

export function DealFormDialog({
  deal,
  companies,
  contacts,
  trigger,
  defaultStage,
}: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [companyId, setCompanyId] = useState(deal?.company_id ?? "");
  const [contactId, setContactId] = useState(deal?.contact_id ?? "");
  const [stage, setStage] = useState(deal?.stage ?? defaultStage ?? "new");
  const isEdit = Boolean(deal);

  function handleSubmit(formData: FormData) {
    formData.set("company_id", companyId);
    formData.set("contact_id", contactId);
    formData.set("stage", stage);
    startTransition(async () => {
      try {
        if (isEdit && deal) {
          await updateDeal(deal.id, formData);
          toast.success("Deal updated");
        } else {
          await createDeal(formData);
          toast.success("Deal added");
        }
        setOpen(false);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Something went wrong");
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          trigger ?? (
            <Button size="sm">
              <Plus className="h-4 w-4" />
              Add deal
            </Button>
          )
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit deal" : "Add deal"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update this deal." : "Add a new deal to your pipeline."}
          </DialogDescription>
        </DialogHeader>
        <form action={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              defaultValue={deal?.title}
              placeholder="New website project"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="value">Value (USD)</Label>
              <Input
                id="value"
                name="value"
                type="number"
                min="0"
                step="1"
                defaultValue={deal?.value ?? 0}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Stage</Label>
              <Select
                value={stage}
                onValueChange={(v) => setStage((v ?? "new") as Deal["stage"])}
              >
                <SelectTrigger>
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
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label>Company</Label>
            <Select
              value={companyId}
              onValueChange={(value) => setCompanyId(value ?? "")}
            >
              <SelectTrigger>
                <SelectValue placeholder="No company" />
              </SelectTrigger>
              <SelectContent>
                {companies.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label>Contact</Label>
            <Select
              value={contactId}
              onValueChange={(value) => setContactId(value ?? "")}
            >
              <SelectTrigger>
                <SelectValue placeholder="No contact" />
              </SelectTrigger>
              <SelectContent>
                {contacts.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.first_name} {c.last_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              defaultValue={deal?.notes ?? ""}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving…" : isEdit ? "Save changes" : "Add deal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
