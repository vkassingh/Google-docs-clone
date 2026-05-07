"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createDocument() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const { data, error } = await supabase
    .from("documents")
    .insert({ title: "Untitled", owner_id: user.id, content: null })
    .select("id")
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard");
  redirect(`/documents/${data.id}`);
}

export async function deleteDocument(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("documents").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard");
}

export async function renameDocument(id: string, title: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("documents")
    .update({ title: title.trim() || "Untitled" })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/documents/${id}`);
}

export async function saveDocumentContent(
  id: string,
  content: Record<string, unknown>
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("documents")
    .update({ content })
    .eq("id", id);
  if (error) throw new Error(error.message);
}
