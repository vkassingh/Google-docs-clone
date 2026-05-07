"use client";

import { useRef, useState, type DragEvent } from "react";
import { Editor } from "@tiptap/react";
import { UploadCloud } from "lucide-react";
import { useToast } from "@/lib/use-toast";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function ImportDropzone({ editor }: { editor: Editor }) {
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement | null>(null);
  const { toast } = useToast();

  const handleRawContent = async (payload: string) => {
    const normalized = payload
      .split(/\r?\n\r?\n/)
      .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\r?\n/g, "<br />")}</p>`)
      .join("");

    editor.commands.setContent(normalized);
    toast({
      title: "File imported",
      description: "Your markdown or text file has been loaded into the editor.",
    });
  };

  const handleFile = async (file: File | null) => {
    if (!file) return;

    const allowedExtensions = [".md", ".txt"];
    if (!allowedExtensions.some((ext) => file.name.toLowerCase().endsWith(ext))) {
      toast({
        title: "Unsupported file",
        description: "Please upload a .md or .txt file.",
        variant: "destructive",
      });
      return;
    }

    const text = await file.text();
    await handleRawContent(text);
  };

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    await handleFile(event.dataTransfer.files?.[0] ?? null);
  };

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`mx-4 mb-4 rounded-xl border border-dashed px-4 py-5 text-center transition ${
        dragging ? "border-blue-400 bg-blue-50" : "border-gray-200 bg-white"
      }`}
    >
      <input
        ref={fileInput}
        type="file"
        accept=".md,.txt"
        className="hidden"
        onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
      />
      <div className="flex flex-col items-center justify-center gap-2">
        <UploadCloud className="w-6 h-6 text-blue-500" />
        <p className="text-sm font-medium text-gray-900">Import from Markdown or text</p>
        <p className="text-xs text-gray-500">Drop a .md/.txt file here or click to upload.</p>
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
        >
          Upload file
        </button>
      </div>
    </div>
  );
}
