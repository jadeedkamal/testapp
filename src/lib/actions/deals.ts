"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { DealStage } from "@/lib/supabase/types";

export async function createDeal(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const title = String(formData.get("title") ?? "").trim();
  if (!title) throw new Error("Deal title is required");

  const { error } = await supabase.from("deals").insert({
    title,
    value: Number(formData.get("value") ?? 0) || 0,
    stage: (String(formData.get("stage") ?? "new") as DealStage),
    company_id: emptyToNull(formData.get("company_id")),
    contact_id: emptyToNull(formData.get("contact_id")),
    notes: emptyToNull(formData.get("notes")),
    created_by: user?.id ?? null,
  });
  if (error) throw new Error(error.message);

  revalidatePath("/deals");
}

export async function updateDeal(id: string, formData: FormData) {
  const supabase = await createClient();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) throw new Error("Deal title is required");

  const { error } = await supabase
    .from("deals")
    .update({
      title,
      value: Number(formData.get("value") ?? 0) || 0,
      stage: String(formData.get("stage") ?? "new") as DealStage,
      company_id: emptyToNull(formData.get("company_id")),
      contact_id: emptyToNull(formData.get("contact_id")),
      notes: emptyToNull(formData.get("notes")),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/deals");
}

export async function updateDealStage(id: string, stage: DealStage) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("deals")
    .update({ stage })
    .eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/deals");
}

export async function deleteDeal(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("deals").delete().eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/deals");
}

function emptyToNull(value: FormDataEntryValue | null) {
  const str = String(value ?? "").trim();
  return str.length ? str : null;
}
