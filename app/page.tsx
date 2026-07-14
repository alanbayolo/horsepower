import { PageTransition } from "@/components/page-transition";

export default function Home() {
  return (
    <PageTransition>
      <main className="max-w-4xl mx-auto px-6 py-16">
        <h1 className="font-mono text-4xl mb-4 text-foreground lowercase">
          personal hub
        </h1>
        <p className="text-sm text-muted-foreground">
          links, shows, music, and writing
        </p>
      </main>
    </PageTransition>
  );
}

