import { createServerClient } from "@/lib/supabase/server";
import { LinkCard } from "@/components/link-card";
import { PageTransition } from "@/components/page-transition";

export const revalidate = 60;

export default async function LinksPage() {
  const supabase = await createServerClient();
  const { data: links } = await supabase
    .from("links")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <PageTransition>
      <main className="max-w-4xl mx-auto px-6 py-16">
        <h1 className="font-mono text-2xl mb-10 text-muted-foreground lowercase">
          links
        </h1>
        {links && links.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {links.map((link) => (
              <LinkCard key={link.id} link={link} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">no links yet</p>
        )}
      </main>
    </PageTransition>
  );
}
