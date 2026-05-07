export type Document = {
  id: string;
  created_at: string;
  updated_at: string;
  title: string;
  content: Record<string, unknown> | null;
  owner_id: string;
};

export type Profile = {
  id: string;
  email: string;
  avatar_url: string | null;
};

export type DocumentShare = {
  id: string;
  document_id: string;
  user_id: string;
  permission: "read" | "edit";
  profiles?: Profile;
};
