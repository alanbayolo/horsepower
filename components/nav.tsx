"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/links", label: "links" },
  { href: "/shows", label: "shows" },
  { href: "/music", label: "music" },
  { href: "/blog", label: "blog" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <header className="border-b border-border">
      <nav className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-8">
        <Link
          href="/"
          className="font-mono text-sm text-foreground hover:text-muted-foreground transition-colors"
        >
          hub
        </Link>
        <div className="flex items-center gap-6">
          {links.map(({ href, label }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={`text-sm transition-colors ${
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
