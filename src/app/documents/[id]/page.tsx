import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { DocumentEditor } from "@/components/editor/document-editor";
import { ShareDocumentButton } from "@/components/editor/share-document";
import { ChevronLeft } from "lucide-react";
import type { Document } from "@/lib/types";

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const service = createServiceClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const { data: doc } = await service
    .from("documents")
    .select("*")
    .eq("id", id)
    .single();

  if (!doc) notFound();

  const isOwner = doc.owner_id === user.id;

  // check share permission
  let canEdit = isOwner;
  if (!isOwner) {
    const { data: share } = await service
      .from("document_shares")
      .select("permission")
      .eq("document_id", id)
      .eq("user_id", user.id)
      .single();

    if (!share) redirect("/403");
    canEdit = share.permission === "edit";
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Top nav */}
      <nav className="bg-white border-b border-gray-200 px-4 py-2 flex items-center gap-3 sticky top-0 z-10">
        <Link
          href="/dashboard"
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Docs
        </Link>
        <span className="text-gray-300">|</span>
        <span className="text-sm text-gray-700 font-medium truncate max-w-xs">
          {doc.title}
        </span>
        {canEdit && <ShareDocumentButton documentId={id} />}
        {!canEdit && (
          <span className="ml-auto text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
            View only
          </span>
        )}
      </nav>

      {/* Editor */}
      <div className="flex-1 max-w-4xl w-full mx-auto my-6 bg-white rounded-lg shadow-sm overflow-hidden">
        <DocumentEditor doc={doc as Document} canEdit={canEdit} />
      </div>
    </div>
  );
}
