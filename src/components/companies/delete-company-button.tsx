"use client";

import { DeleteButton } from "@/components/shared/delete-button";
import { deleteCompany } from "@/lib/actions/companies";

export function DeleteCompanyButton({ id }: { id: string }) {
  return (
    <DeleteButton
      onDelete={() => deleteCompany(id)}
      label="Delete company?"
      description="This will permanently delete the company. Contacts and deals linked to it will be unlinked, not deleted."
    />
  );
}
