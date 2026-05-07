import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createDocument, deleteDocument } from "@/lib/actions/documents";
import { Button } from "@/components/ui/button";
import { FilePlus, FileText, LogOut, Trash2 } from "lucide-react";
import type { Document } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const { data: ownedDocs } = await supabase
    .from("documents")
    .select("*")
    .eq("owner_id", user.id)
    .order("updated_at", { ascending: false });

  const { data: sharedRows } = await supabase
    .from("document_shares")
    .select("permission, documents(*)")
    .eq("user_id", user.id);

  const sharedDocs = (sharedRows ?? []).map((r) => ({
    ...(r.documents as unknown as Document),
    permission: r.permission,
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-6 h-6 text-blue-600" />
          <span className="text-lg font-semibold text-gray-900">Docs</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">{user.email}</span>
          <form action={async () => {
            "use server";
            const supabase = await createClient();
            await supabase.auth.signOut();
            redirect("/");
          }}>
            <Button variant="ghost" size="sm" type="submit">
              <LogOut className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10 space-y-10">
        {/* Create new */}
        <section>
          <form action={createDocument}>
            <button
              type="submit"
              className="flex flex-col items-center justify-center w-36 h-44 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors group"
            >
              <FilePlus className="w-8 h-8 text-gray-400 group-hover:text-blue-500 mb-2" />
              <span className="text-sm text-gray-500 group-hover:text-blue-600">New document</span>
            </button>
          </form>
        </section>

        {/* Owned documents */}
        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
            My Documents
          </h2>
          {!ownedDocs?.length ? (
            <p className="text-sm text-gray-400">No documents yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {ownedDocs.map((doc) => (
                <DocCard key={doc.id} doc={doc} canDelete />
              ))}
            </div>
          )}
        </section>

        {/* Shared with me */}
        {sharedDocs.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
              Shared with me
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sharedDocs.map((doc) => (
                <DocCard key={doc.id} doc={doc} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function DocCard({ doc, canDelete }: { doc: Document; canDelete?: boolean }) {
  const updated = new Date(doc.updated_at).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow group relative">
      <Link href={`/documents/${doc.id}`} className="block">
        <div className="w-full h-24 bg-gray-50 rounded mb-3 flex items-center justify-center">
          <FileText className="w-8 h-8 text-gray-300" />
        </div>
        <p className="text-sm font-medium text-gray-900 truncate">{doc.title}</p>
        <p className="text-xs text-gray-400 mt-1">{updated}</p>
      </Link>
      {canDelete && (
        <form
          action={deleteDocument.bind(null, doc.id)}
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <button
            type="submit"
            className="p-1 rounded hover:bg-red-50 text-gray-400 hover:text-red-500"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </form>
      )}
    </div>
  );
}
