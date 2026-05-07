import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6 py-12">
      <div className="max-w-lg rounded-3xl border border-gray-200 bg-white p-10 text-center shadow-sm">
        <ShieldAlert className="mx-auto mb-6 h-12 w-12 text-red-500" />
        <h1 className="text-3xl font-semibold text-gray-900">Access denied</h1>
        <p className="mt-4 text-sm text-gray-500">
          You do not have permission to view this document. If it was shared with you, ask the owner to grant access.
        </p>
        <Link
          href="/dashboard"
          className="mt-8 inline-flex rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
