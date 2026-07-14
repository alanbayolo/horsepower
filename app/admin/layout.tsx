import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <nav className="flex gap-6 mb-10 border-b border-border pb-4">
        <a href="/admin/links" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
          links
        </a>
        <a href="/admin/shows" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
          shows
        </a>
        <a href="/admin/music" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
          music
        </a>
      </nav>
      {children}
    </div>
  );
}
