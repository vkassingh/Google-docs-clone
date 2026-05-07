import { describe, it, expect, beforeEach, vi } from "vitest";
import { createDocument, shareDocument } from "@/lib/actions/documents";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(),
  createServiceClient: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

describe("document actions", () => {
  const mockRedirect = redirect as unknown as ReturnType<typeof vi.fn>;
  const mockRevalidatePath = revalidatePath as unknown as ReturnType<typeof vi.fn>;
  const mockCreateClient = createClient as unknown as ReturnType<typeof vi.fn>;
  const mockCreateServiceClient = createServiceClient as unknown as ReturnType<typeof vi.fn>;

  const service = {} as any;
  service.from = vi.fn(() => service);
  service.insert = vi.fn(() => service);
  service.select = vi.fn(() => service);
  service.single = vi.fn();
  service.eq = vi.fn(() => service);
  service.update = vi.fn(() => service);
  service.delete = vi.fn(() => service);
  service.upsert = vi.fn(() => service);

  beforeEach(() => {
    mockRedirect.mockClear();
    mockRevalidatePath.mockClear();
    mockCreateClient.mockClear();
    mockCreateServiceClient.mockClear();

    service.from.mockClear();
    service.insert.mockClear();
    service.select.mockClear();
    service.single.mockReset();
    service.eq.mockClear();
    service.update.mockClear();
    service.delete.mockClear();
    service.upsert.mockClear();

    mockCreateServiceClient.mockReturnValue(service);
  });

  it("redirects to / when no user is authenticated in createDocument", async () => {
    mockCreateClient.mockResolvedValue({ auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null } }) } });
    await createDocument();
    expect(mockRedirect).toHaveBeenCalledWith("/");
  });

  it("creates a document and redirects to the new document page", async () => {
    mockCreateClient.mockResolvedValue({ auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: "user-1" } } }) } });
    mockCreateServiceClient.mockResolvedValue(service);
    service.single.mockResolvedValue({ data: { id: "doc-1" }, error: null });

    await createDocument();

    expect(service.from).toHaveBeenCalledWith("documents");
    expect(service.insert).toHaveBeenCalled();
    expect(mockRevalidatePath).toHaveBeenCalledWith("/dashboard");
    expect(mockRedirect).toHaveBeenCalledWith("/documents/doc-1");
  });

  it("throws when a non-owner attempts to share a document", async () => {
    mockCreateClient.mockResolvedValue({ auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: "user-1" } } }) } });
    mockCreateServiceClient.mockResolvedValue(service);
    service.single
      .mockResolvedValueOnce({ data: { owner_id: "other-user" }, error: null })
      .mockResolvedValueOnce({ data: null, error: null });

    await expect(shareDocument("doc-1", "test@example.com")).rejects.toThrow(
      "Only the owner can share this document."
    );
  });

  it("shares a document when the recipient exists", async () => {
    mockCreateClient.mockResolvedValue({ auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: "user-1" } } }) } });
    mockCreateServiceClient.mockResolvedValue(service);
    service.single
      .mockResolvedValueOnce({ data: { owner_id: "user-1" }, error: null })
      .mockResolvedValueOnce({ data: { id: "target-user", email: "test@example.com" }, error: null });
    service.upsert.mockResolvedValue({ error: null });

    await shareDocument("doc-1", "test@example.com");

    expect(service.upsert).toHaveBeenCalledWith(
      {
        document_id: "doc-1",
        user_id: "target-user",
        permission: "edit",
      },
      { onConflict: ["document_id", "user_id"] }
    );
  });
});
