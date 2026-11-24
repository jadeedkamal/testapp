"use client";

import { DeleteButton } from "@/components/shared/delete-button";
import { deleteDeal } from "@/lib/actions/deals";

export function DeleteDealButton({ id }: { id: string }) {
  return (
    <DeleteButton
      onDelete={() => deleteDeal(id)}
      label="Delete deal?"
      description="This will permanently delete the deal."
    />
  );
}
