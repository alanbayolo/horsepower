import { createServerClient } from "@/lib/supabase/server";
import { addLink, deleteLink } from "./actions";

export default async function AdminLinksPage() {
  const supabase = await createServerClient();
  const { data: links } = await supabase
    .from("links")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="font-mono text-2xl mb-8 text-foreground lowercase">links</h1>

      {/* Add link form */}
      <form action={addLink} className="border border-border rounded-md p-6 mb-10 flex flex-col gap-4 bg-surface">
        <h2 className="font-mono text-sm text-muted-foreground mb-2">add link</h2>
        <input
          type="url"
          name="url"
          required
          placeholder="https://..."
          className="w-full bg-surface-2 border border-border text-foreground placeholder:text-text-faint rounded-md px-3 py-2 text-sm outline-none focus:border-muted-foreground transition-colors"
        />
        <input
          type="text"
          name="title"
          placeholder="title (optional — auto-fetched from OG)"
          className="w-full bg-surface-2 border border-border text-foreground placeholder:text-text-faint rounded-md px-3 py-2 text-sm outline-none focus:border-muted-foreground transition-colors"
        />
        <textarea
          name="description"
          placeholder="description (optional)"
          rows={2}
          className="w-full bg-surface-2 border border-border text-foreground placeholder:text-text-faint rounded-md px-3 py-2 text-sm outline-none focus:border-muted-foreground transition-colors resize-none"
        />
        <input
          type="text"
          name="tags"
          placeholder="tags (comma-separated)"
          className="w-full bg-surface-2 border border-border text-foreground placeholder:text-text-faint rounded-md px-3 py-2 text-sm outline-none focus:border-muted-foreground transition-colors"
        />
        <button
          type="submit"
          className="self-start bg-foreground text-background rounded-md px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity"
        >
          save link
        </button>
      </form>

      {/* Links list */}
      <div className="flex flex-col divide-y divide-border">
        {links?.map((link) => (
          <div key={link.id} className="py-4 flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1 min-w-0">
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-foreground hover:text-muted-foreground transition-colors truncate"
              >
                {link.title || link.url}
              </a>
              {link.description && (
                <p className="text-xs text-muted-foreground line-clamp-1">{link.description}</p>
              )}
              <span className="font-mono text-[11px] text-text-faint">
                {link.url}
              </span>
            </div>
            <form action={deleteLink}>
              <input type="hidden" name="id" value={link.id} />
              <button
                type="submit"
                className="text-xs text-muted-foreground hover:text-destructive transition-colors shrink-0"
              >
                delete
              </button>
            </form>
          </div>
        ))}
        {!links?.length && (
          <p className="text-sm text-muted-foreground py-4">no links yet</p>
        )}
      </div>
    </div>
  );
}
