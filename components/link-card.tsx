"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";

type Link = {
  id: string;
  url: string;
  title: string | null;
  description: string | null;
  og_image: string | null;
  tags: string[];
  created_at: string;
};

function getDomain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function LinkCard({ link }: { link: Link }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      whileHover={reduce ? {} : { scale: 1.01 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <a
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col border border-border bg-surface hover:bg-surface-2 transition-colors rounded-md p-4 h-full"
      >
        {link.og_image ? (
          <div className="relative w-full aspect-video mb-3 overflow-hidden rounded-sm">
            <Image
              src={link.og_image}
              alt={link.title ?? ""}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        ) : (
          <div className="w-full aspect-video mb-3 rounded-sm bg-surface-2 flex items-center justify-center">
            <span className="font-mono text-xs text-text-faint">
              {getDomain(link.url)}
            </span>
          </div>
        )}

        {link.title && (
          <p className="text-sm font-medium text-foreground mb-1 line-clamp-2">
            {link.title}
          </p>
        )}

        {link.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mb-3 flex-1">
            {link.description}
          </p>
        )}

        <div className="mt-auto flex flex-wrap gap-1 items-center justify-between">
          <span className="font-mono text-[11px] text-text-faint">
            {getDomain(link.url)}
          </span>
          <div className="flex gap-1 flex-wrap">
            {link.tags?.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="text-[10px] px-1.5 py-0 bg-surface-2 text-muted-foreground border-0"
              >
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      </a>
    </motion.div>
  );
}
