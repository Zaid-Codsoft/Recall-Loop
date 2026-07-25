import { redirect } from "next/navigation";
import { NavBar } from "@/components/layout/nav-bar";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="text-xl font-semibold">Supabase isn&apos;t configured yet</h1>
        <p className="text-sm text-muted-foreground">
          Copy <code className="rounded bg-muted px-1.5 py-0.5">.env.example</code> to{" "}
          <code className="rounded bg-muted px-1.5 py-0.5">.env.local</code>, fill in your Supabase project
          credentials, and run the migration in <code className="rounded bg-muted px-1.5 py-0.5">supabase/migrations</code>.
        </p>
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex flex-1 flex-col">
      <NavBar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
