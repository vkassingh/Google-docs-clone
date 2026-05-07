"use client";

import type { Editor } from "@tiptap/react";
import {
  Bold, Italic, Underline, List, ListOrdered,
  Heading1, Heading2, Heading3,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Props = { editor: Editor };

type ToolbarButton = {
  icon: React.ReactNode;
  label: string;
  action: () => void;
  isActive: boolean;
};

export function EditorToolbar({ editor }: Props) {
  const buttons: ToolbarButton[] = [
    {
      icon: <Heading1 className="w-4 h-4" />,
      label: "Heading 1",
      action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
      isActive: editor.isActive("heading", { level: 1 }),
    },
    {
      icon: <Heading2 className="w-4 h-4" />,
      label: "Heading 2",
      action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      isActive: editor.isActive("heading", { level: 2 }),
    },
    {
      icon: <Heading3 className="w-4 h-4" />,
      label: "Heading 3",
      action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
      isActive: editor.isActive("heading", { level: 3 }),
    },
    {
      icon: <Bold className="w-4 h-4" />,
      label: "Bold",
      action: () => editor.chain().focus().toggleBold().run(),
      isActive: editor.isActive("bold"),
    },
    {
      icon: <Italic className="w-4 h-4" />,
      label: "Italic",
      action: () => editor.chain().focus().toggleItalic().run(),
      isActive: editor.isActive("italic"),
    },
    {
      icon: <Underline className="w-4 h-4" />,
      label: "Underline",
      action: () => editor.chain().focus().toggleUnderline().run(),
      isActive: editor.isActive("underline"),
    },
    {
      icon: <List className="w-4 h-4" />,
      label: "Bullet list",
      action: () => editor.chain().focus().toggleBulletList().run(),
      isActive: editor.isActive("bulletList"),
    },
    {
      icon: <ListOrdered className="w-4 h-4" />,
      label: "Numbered list",
      action: () => editor.chain().focus().toggleOrderedList().run(),
      isActive: editor.isActive("orderedList"),
    },
  ];

  const separatorAfter = [2, 5]; // after H3 and Underline

  return (
    <div className="flex items-center gap-0.5 px-4 py-2 border-b border-gray-200 bg-white flex-wrap">
      {buttons.map((btn, i) => (
        <span key={btn.label} className="flex items-center">
          <button
            type="button"
            onClick={btn.action}
            title={btn.label}
            className={cn(
              "p-2 rounded hover:bg-gray-100 transition-colors",
              btn.isActive && "bg-blue-100 text-blue-700"
            )}
          >
            {btn.icon}
          </button>
          {separatorAfter.includes(i) && (
            <span className="w-px h-5 bg-gray-200 mx-1" />
          )}
        </span>
      ))}
    </div>
  );
}
