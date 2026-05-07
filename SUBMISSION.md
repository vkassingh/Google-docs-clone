# Submission Details

This document outlines the features and components included in this Google Docs clone submission.

## Core Functionality

- **Dashboard**: A premium central hub featuring a "Start a new document" section and a list of personal and shared documents.
- **Document Creation**: Multiple ways to create documents:
  - A prominent "Create Document" action button.
  - Interactive "Blank" document templates.
  - Automatically redirects to the editor upon creation.
- **Rich Text Editor**: A fully functional editor using Tiptap, supporting basic formatting and real-time updates.
- **Autosave**: Implementation of a debounced autosave feature that persists content to Supabase.
- **Document Settings**:
  - **Rename**: Users can change the title of their documents directly from the editor header.
  - **Delete**: Users can remove their documents from the dashboard.
- **Sharing System**: 
  - Ability to share documents with other registered users via email.
  - Permissions management (Edit access).
  - "View-only" mode for shared documents where the user doesn't have edit permissions.

## Key Technical Implementations

- **Server Actions**: Used for database mutations (creating, deleting, renaming, sharing) to leverage Next.js server-side capabilities.
- **Supabase Integration**: 
  - **Auth**: Email/Password authentication.
  - **PostgreSQL**: Relational storage for documents, profiles, and shares.
  - **RLS (Row Level Security)**: Configured to ensure data privacy (though some server-side fetches use the service role client for specific administrative tasks).
- **Modern UI/UX**:
  - Material Design-inspired premium aesthetics.
  - Toast notifications for user feedback (errors, success messages).
  - Responsive layouts for various screen sizes.


## Included Files

- **Frontend**: All `.tsx` and `.css` files in `src/app` and `src/components`.
- **Backend Logic**: Server actions and Supabase client configurations in `src/lib`.
- **Database**: `supabase/schema.sql` containing the full database structure.
- **Testing**: `src/__tests__` containing the test suite.
- **Documentation**: `README.md` and `SUBMISSION.md`.
