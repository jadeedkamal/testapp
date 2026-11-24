"use client";

import { useRef, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { addContactActivity } from "@/lib/actions/contacts";
import { toast } from "sonner";

export function AddNoteForm({ contactId }: { contactId: string }) {
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      try {
        await addContactActivity(contactId, formData);
        formRef.current?.reset();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Something went wrong");
      }
    });
  }

  return (
    <form ref={formRef} action={handleSubmit} className="flex flex-col gap-2">
      <Textarea
        name="body"
        placeholder="Log a call, meeting, or note…"
        rows={2}
        required
      />
      <Button type="submit" size="sm" className="self-end" disabled={isPending}>
        {isPending ? "Adding…" : "Add note"}
      </Button>
    </form>
  );
}
