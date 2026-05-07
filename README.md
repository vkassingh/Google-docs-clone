# ZenDoc - Google Docs Clone

ZenDoc is a minimalist, high-performance Google Docs clone built with Next.js, Supabase, and Tiptap. It features real-time-ish autosave, document sharing, and a clean, premium design system.

## Features

- **Authentication**: Secure sign-up and login powered by Supabase Auth.
- **Rich Text Editing**: A powerful editor based on Tiptap with support for:
  - Text formatting (Bold, Italic, Underline, etc.)
  - Headings and lists
  - Placeholders
- **Document Management**:
  - Create new documents from the dashboard.
  - Rename documents in real-time.
  - Delete documents.
- **Autosave**: Changes are automatically saved to the database with a visual status indicator.
- **Sharing**: Share documents with other users via email with edit/view permissions.
- **Responsive Design**: Premium UI built with Tailwind CSS and a custom design system.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database & Auth**: Supabase
- **Editor**: Tiptap
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Components**: Radix UI
- **Testing**: Vitest

## Local Setup

### Prerequisites

- Node.js (v18+)
- npm or yarn
- A Supabase project

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd google-docs-clone
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Variables**:
   Create a `.env.local` file in the root directory and add your Supabase credentials:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   ```

4. **Database Setup**:
   Apply the schema found in `supabase/schema.sql` to your Supabase project via the SQL Editor in the Supabase Dashboard.

5. **(Optional) Seed Data**:
   If you want to populate the database with initial data:
   ```bash
   npm run seed
   ```

### Running the Application

Start the development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Running Tests

To run the unit and integration tests:
```bash
npm run test
```

## Folder Structure

- `src/app`: Next.js App Router pages and layouts.
- `src/components`: Reusable UI and Editor components.
- `src/lib`: Utility functions, Supabase clients, and server actions.
- `supabase`: Database schema and configuration.
- `scripts`: Utility scripts (e.g., seeding).
