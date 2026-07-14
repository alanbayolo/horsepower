export default function AdminPage() {
  return (
    <div>
      <h1 className="font-mono text-2xl mb-6 text-foreground lowercase">dashboard</h1>
      <div className="flex flex-col gap-2 text-sm text-muted-foreground">
        <a href="/admin/links" className="hover:text-foreground transition-colors">→ manage links</a>
        <a href="/admin/shows" className="hover:text-foreground transition-colors">→ manage shows</a>
        <a href="/admin/music" className="hover:text-foreground transition-colors">→ manage music</a>
      </div>
    </div>
  );
}
