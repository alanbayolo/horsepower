import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

serve(async (req) => {
  const { url } = await req.json();

  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0" },
  });
  const html = await res.text();

  const get = (prop: string) =>
    html.match(
      new RegExp(
        `<meta[^>]*property=["']${prop}["'][^>]*content=["']([^"']+)["']`,
        "i"
      )
    )?.[1] ||
    html.match(
      new RegExp(
        `<meta[^>]*content=["']([^"']+)["'][^>]*property=["']${prop}["']`,
        "i"
      )
    )?.[1] ||
    "";

  const title =
    get("og:title") || html.match(/<title>([^<]+)<\/title>/i)?.[1] || "";
  const description = get("og:description") || "";
  const og_image = get("og:image") || "";

  return new Response(JSON.stringify({ title, description, og_image }), {
    headers: { "Content-Type": "application/json" },
  });
});
