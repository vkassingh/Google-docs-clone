"use client";

import * as React from "react";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail, Share2 } from "lucide-react";
import { useToast } from "@/lib/use-toast";
import { shareDocument, getDocumentShares, removeShare } from "@/lib/actions/documents";
import { Loader2, UserMinus } from "lucide-react";

export function ShareDocumentButton({ documentId }: { documentId: string }) {
  const [open, setOpen] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [permission, setPermission] = React.useState<"read" | "edit">("edit");
  const [shares, setShares] = React.useState<any[]>([]);
  const [loadingShares, setLoadingShares] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();

  const { toast } = useToast();

  const fetchShares = React.useCallback(async () => {
    setLoadingShares(true);
    try {
      const data = await getDocumentShares(documentId);
      setShares(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingShares(false);
    }
  }, [documentId]);

  React.useEffect(() => {
    if (open) fetchShares();
  }, [open, fetchShares]);


  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedEmail = email.trim();
    if (!normalizedEmail) {
      toast({
        title: "Enter an email",
        description: "Please provide an email address to share this document.",
        variant: "destructive",
      });
      return;
    }

    startTransition(async () => {
      try {
        await shareDocument(documentId, normalizedEmail, permission);
        setEmail("");
        fetchShares();
        toast({
          title: "Document shared",
          description: `${normalizedEmail} can now access this document.`,
        });
      } catch (error: any) {
        toast({
          title: "Could not share",
          description: error?.message ?? "Unable to share document.",
          variant: "destructive",
        });
      }
    });
  };

  const handleRemove = async (userId: string) => {
    try {
      await removeShare(documentId, userId);
      fetchShares();
      toast({ title: "Access removed" });
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };


  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="ml-auto">
          <Share2 className="w-4 h-4" />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share document</DialogTitle>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label htmlFor="share-email" className="block text-sm font-medium text-gray-700">
              Add people
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="share-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  className="pl-10"
                  required
                />
              </div>
              <select
                value={permission}
                onChange={(e) => setPermission(e.target.value as any)}
                className="bg-white border border-gray-200 rounded-md px-2 text-sm outline-none"
              >
                <option value="edit">Editor</option>
                <option value="read">Viewer</option>
              </select>
              <Button type="submit" size="sm" disabled={isPending}>
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add"}
              </Button>
            </div>
          </div>
        </form>

        <div className="mt-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">People with access</h3>
          {loadingShares ? (
            <div className="flex justify-center py-4">
              <Loader2 className="w-6 h-6 text-gray-300 animate-spin" />
            </div>
          ) : shares.length === 0 ? (
            <p className="text-sm text-gray-400 py-2 italic">No one else has access yet.</p>
          ) : (
            <div className="space-y-3">
              {shares.map((share) => (
                <div key={share.userId} className="flex items-center justify-between group">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-gray-700">{share.email}</span>
                    <span className="text-xs text-gray-400 capitalize">{share.permission}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => handleRemove(share.userId)}
                  >
                    <UserMinus className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
