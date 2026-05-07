import { render, screen } from "@testing-library/react";
import { vi, describe, it, beforeEach, expect } from "vitest";
import { ShareDocumentButton } from "@/components/editor/share-document";
import { useToast } from "@/lib/use-toast";
import { shareDocument } from "@/lib/actions/documents";

vi.mock("@/lib/use-toast", () => ({
  useToast: vi.fn(),
}));

vi.mock("@/lib/actions/documents", () => ({
  shareDocument: vi.fn(),
}));

const mockToast = vi.fn();
const mockShareDocument = shareDocument as unknown as ReturnType<typeof vi.fn>;

describe("ShareDocumentButton", () => {
  beforeEach(() => {
    mockToast.mockClear();
    mockShareDocument.mockClear();
    const useToastMock = useToast as unknown as ReturnType<typeof vi.fn>;
    useToastMock.mockReturnValue({ toast: mockToast });
  });

  it("renders the share trigger button", () => {
    render(<ShareDocumentButton documentId="doc-123" />);
    expect(screen.getByRole("button", { name: /share/i })).toBeInTheDocument();
  });
});
