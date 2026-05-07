import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { vi, describe, it, beforeEach, expect } from "vitest";
import { ImportDropzone } from "@/components/editor/import-dropzone";
import { useToast } from "@/lib/use-toast";

vi.mock("@/lib/use-toast", () => ({
  useToast: vi.fn(),
}));

const mockToast = vi.fn();

describe("ImportDropzone", () => {
  beforeEach(() => {
    mockToast.mockClear();
    const useToastMock = useToast as unknown as ReturnType<typeof vi.fn>;
    useToastMock.mockReturnValue({ toast: mockToast });
  });

  it("loads markdown files into the editor and shows a success toast", async () => {
    const editor = { commands: { setContent: vi.fn() } } as any;
    const { container } = render(<ImportDropzone editor={editor} />);

    const file = {
      name: "sample.md",
      type: "text/markdown",
      text: vi.fn().mockResolvedValue("Hello world\n\nThis is a test"),
    } as unknown as File;

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => expect(editor.commands.setContent).toHaveBeenCalled());
    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "File imported",
        description: "Your markdown or text file has been loaded into the editor.",
      })
    );
  });

  it("rejects unsupported file extensions and shows an error toast", async () => {
    const editor = { commands: { setContent: vi.fn() } } as any;
    const { container } = render(<ImportDropzone editor={editor} />);

    const file = new File(["Bad content"], "sample.pdf", {
      type: "application/pdf",
    });

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => expect(mockToast).toHaveBeenCalled());
    expect(editor.commands.setContent).not.toHaveBeenCalled();
    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Unsupported file",
        description: "Please upload a .md or .txt file.",
        variant: "destructive",
      })
    );
  });
});
