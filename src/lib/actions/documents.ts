"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";

function handleSchemaError(error: { code?: string; message?: string } | null) {
  if (!error) return null;
  if (error.code === "PGRST205" || /Could not find the table/.test(error.message ?? "")) {
    return new Error(
      "Supabase schema is not initialized. Run `npx supabase db push` or apply `supabase/schema.sql` to create the missing tables."
    );
  }
  return null;
}

export async function createDocument() {
  const supabase = await createClient();
  const service = createServiceClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return redirect("/");

  const { data, error } = await service
    .from("documents")
    .insert({ title: "Untitled", owner_id: user.id, content: null })
    .select("id")
    .single();

  const schemaError = handleSchemaError(error);
  if (schemaError) throw schemaError;
  if (error) throw new Error(error.message);
  if (!data?.id) throw new Error("Could not create document.");

  revalidatePath("/dashboard");
  return redirect(`/documents/${data.id}`);
}

export async function deleteDocument(id: string) {
  const supabase = await createClient();
  const service = createServiceClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return redirect("/");

  const { data: doc, error: fetchError } = await service
    .from("documents")
    .select("owner_id")
    .eq("id", id)
    .single();
  if (fetchError || !doc) throw new Error("Document not found.");
  if (doc.owner_id !== user.id) throw new Error("Not authorized to delete this document.");

  const { error } = await service.from("documents").delete().eq("id", id);
  const schemaError = handleSchemaError(error);
  if (schemaError) throw schemaError;
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard");
}

export async function renameDocument(id: string, title: string) {
  const supabase = await createClient();
  const service = createServiceClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return redirect("/");

  const { data: doc, error: fetchError } = await service
    .from("documents")
    .select("owner_id")
    .eq("id", id)
    .single();
  if (fetchError || !doc) throw new Error("Document not found.");
  if (doc.owner_id !== user.id) throw new Error("Not authorized to rename this document.");

  const { error } = await service
    .from("documents")
    .update({ title: title.trim() || "Untitled" })
    .eq("id", id);
  const schemaError = handleSchemaError(error);
  if (schemaError) throw schemaError;
  if (error) throw new Error(error.message);
  revalidatePath(`/documents/${id}`);
}

export async function saveDocumentContent(
  id: string,
  content: Record<string, unknown>
) {
  const supabase = await createClient();
  const service = createServiceClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");

  const { data: doc, error: fetchError } = await service
    .from("documents")
    .select("owner_id")
    .eq("id", id)
    .single();
  if (fetchError || !doc) throw new Error("Document not found.");

  if (doc.owner_id !== user.id) {
    const { data: share, error: shareError } = await service
      .from("document_shares")
      .select("permission")
      .eq("document_id", id)
      .eq("user_id", user.id)
      .single();

    if (shareError || !share || share.permission !== "edit") {
      throw new Error("You do not have edit access to this document.");
    }
  }

  const { error } = await service
    .from("documents")
    .update({ content })
    .eq("id", id);
  const schemaError = handleSchemaError(error);
  if (schemaError) throw schemaError;
  if (error) throw new Error(error.message);
}

export async function getDocumentShares(documentId: string) {
  const supabase = await createClient();
  const service = createServiceClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");

  const { data: doc } = await service
    .from("documents")
    .select("owner_id")
    .eq("id", documentId)
    .single();
  
  if (!doc || doc.owner_id !== user.id) return [];

  const { data: shares, error } = await service
    .from("document_shares")
    .select("user_id, permission, profiles(email)")
    .eq("document_id", documentId);
  
  if (error) throw new Error(error.message);
  
  return (shares || []).map(s => ({
    userId: s.user_id,
    permission: s.permission,
    email: (s.profiles as any)?.email
  }));
}

export async function shareDocument(documentId: string, email: string, permission: "read" | "edit" = "edit") {

  "use server";

  const supabase = await createClient();
  const service = createServiceClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("You must be signed in to share documents.");

  const { data: document, error: documentError } = await service
    .from("documents")
    .select("owner_id")
    .eq("id", documentId)
    .single();
  if (documentError || !document) throw new Error("Document not found.");
  if (document.owner_id !== user.id) throw new Error("Only the owner can share this document.");

  const { data: targetUser, error: profileError } = await service
    .from("profiles")
    .select("id, email")
    .eq("email", email)
    .single();

  if (profileError || !targetUser) {
    const schemaError = handleSchemaError(profileError);
    if (schemaError) throw schemaError;
    throw new Error("No user found with that email.");
  }
  if (targetUser.id === user.id) {
    throw new Error("You already own this document.");
  }

  const { error } = await service
    .from("document_shares")
    .upsert(
      {
        document_id: documentId,
        user_id: targetUser.id,
        permission,
      },
      { onConflict: ["document_id", "user_id"] }
    );

  const schemaError = handleSchemaError(error);
  if (schemaError) throw schemaError;
  if (error) throw new Error(error.message);
  revalidatePath(`/documents/${documentId}`);
}

export async function removeShare(documentId: string, userId: string) {
  const supabase = await createClient();
  const service = createServiceClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");

  const { data: doc } = await service
    .from("documents")
    .select("owner_id")
    .eq("id", documentId)
    .single();
  
  if (!doc || doc.owner_id !== user.id) throw new Error("Not authorized.");

  const { error } = await service
    .from("document_shares")
    .delete()
    .eq("document_id", documentId)
    .eq("user_id", userId);
  
  if (error) throw new Error(error.message);
  revalidatePath(`/documents/${documentId}`);
}
