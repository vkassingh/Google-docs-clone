import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const TEST_USERS = [
  { email: "owner@test.com", password: "password123" },
  { email: "collaborator@test.com", password: "password123" },
];

async function seed() {
  for (const user of TEST_USERS) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: user.email,
      password: user.password,
      email_confirm: true,
    });

    if (error?.message?.includes("already been registered")) {
      console.log(`⏭  ${user.email} already exists`);
    } else if (error) {
      console.error(`✗ ${user.email}:`, error.message);
    } else {
      console.log(`✓ Created ${data.user.email}`);
    }
  }
}

seed();
