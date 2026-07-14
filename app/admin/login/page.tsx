import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";

async function sendMagicLink(formData: FormData) {
  "use server";
  const email = formData.get("email") as string;
  const supabase = await createServerClient();

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/admin`,
    },
  });

  if (error) {
    redirect("/admin/login?error=1");
  }

  redirect("/admin/login?sent=1");
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-sm border border-border bg-surface rounded-md p-8">
        <h1 className="font-mono text-xl mb-6 text-foreground lowercase">admin</h1>

        {params.sent && (
          <p className="text-sm text-muted-foreground mb-4">
            check your email for a magic link
          </p>
        )}
        {params.error && (
          <p className="text-sm text-destructive mb-4">
            something went wrong — try again
          </p>
        )}

        <form action={sendMagicLink} className="flex flex-col gap-4">
          <input
            type="email"
            name="email"
            required
            placeholder="your@email.com"
            className="w-full bg-surface-2 border border-border text-foreground placeholder:text-text-faint rounded-md px-3 py-2 text-sm outline-none focus:border-muted-foreground transition-colors"
          />
          <button
            type="submit"
            className="w-full bg-foreground text-background rounded-md px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity"
          >
            send magic link
          </button>
        </form>
      </div>
    </div>
  );
}
