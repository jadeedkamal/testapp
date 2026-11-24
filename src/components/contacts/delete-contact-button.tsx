"use client";

import { DeleteButton } from "@/components/shared/delete-button";
import { deleteContact } from "@/lib/actions/contacts";

export function DeleteContactButton({ id }: { id: string }) {
  return (
    <DeleteButton
      onDelete={() => deleteContact(id)}
      label="Delete contact?"
      description="This will permanently delete the contact and its activity history."
    />
  );
}
