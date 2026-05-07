"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import UnderlineExt from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorToolbar } from "./toolbar";
import { ImportDropzone } from "./import-dropzone";
import { saveDocumentContent, renameDocument } from "@/lib/actions/documents";
import { useToast } from "@/lib/use-toast";
import { Cloud, CloudOff, Loader2 } from "lucide-react";
import type { Document } from "@/lib/types";

type SaveStatus = "saved" | "saving" | "error" | "idle";

export function DocumentEditor({ doc, canEdit }: { doc: Document; canEdit: boolean }) {
  const [title, setTitle] = useState(doc.title);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const renameTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { toast } = useToast();

  const debouncedSave = useCallback(
    (content: Record<string, unknown>) => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      setSaveStatus("saving");
      saveTimer.current = setTimeout(async () => {
        try {
          await saveDocumentContent(doc.id, content);
          setSaveStatus("saved");
        } catch (error) {
          setSaveStatus("error");
          toast({
            title: "Autosave failed",
            description: "We could not save your changes. Check your connection and try again.",
            variant: "destructive",
          });
        }
      }, 2000);
    },
    [doc.id, toast]
  );
const editor = useEditor({
  immediatelyRender: false,
    extensions: [
      StarterKit,
      UnderlineExt,
      Placeholder.configure({ placeholder: "Start writing…" }),
    ],
    content: doc.content ?? "",
    editable: canEdit,
    onUpdate: ({ editor }) => {
      debouncedSave(editor.getJSON() as Record<string, unknown>);
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-sm sm:prose-base max-w-none focus:outline-none min-h-[60vh] px-12 py-10",
      },
    },
  });

  // cleanup timers
  useEffect(() => () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    if (renameTimer.current) clearTimeout(renameTimer.current);
  }, []);

  const handleTitleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTitle(val);
    if (renameTimer.current) clearTimeout(renameTimer.current);
    renameTimer.current = setTimeout(() => {
      renameDocument(doc.id, val);
    }, 1000);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Doc header */}
      <div className="bg-white border-b border-gray-200 px-12 pt-8 pb-2">
        <input
          value={title}
          onChange={handleTitleChange}
          disabled={!canEdit}
          className="w-full text-3xl font-bold text-gray-900 bg-transparent border-none outline-none placeholder:text-gray-300 disabled:cursor-default"
          placeholder="Untitled"
        />
        <div className="flex items-center gap-1.5 mt-2 h-5">
          <SaveIndicator status={saveStatus} />
        </div>
      </div>

      {/* Toolbar */}
      {canEdit && editor && (
        <>
          <EditorToolbar editor={editor} />
          <ImportDropzone editor={editor} />
        </>
      )}

      {/* Editor */}
      <div className="flex-1 bg-white overflow-auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

function SaveIndicator({ status }: { status: SaveStatus }) {
  if (status === "saving")
    return (
      <>
        <Loader2 className="w-3.5 h-3.5 text-gray-400 animate-spin" />
        <span className="text-xs text-gray-400">Saving…</span>
      </>
    );
  if (status === "error")
    return (
      <>
        <CloudOff className="w-3.5 h-3.5 text-red-400" />
        <span className="text-xs text-red-400">Save failed</span>
      </>
    );
  if (status === "saved")
    return (
      <>
        <Cloud className="w-3.5 h-3.5 text-green-500" />
        <span className="text-xs text-green-500">Saved</span>
      </>
    );
  return null;
}
