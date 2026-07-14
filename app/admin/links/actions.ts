"use server";

import { createServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function addLink(formData: FormData) {
  const url = formData.get("url") as string;
  const supabase = await createServerClient();

  // Fetch OG data from edge function
  let og = { title: "", description: "", og_image: "" };
  try {
    const ogRes = await fetch(
      `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/scrape-og`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        },
        body: JSON.stringify({ url }),
      }
    );
    if (ogRes.ok) {
      og = await ogRes.json();
    }
  } catch {
    // Edge function unavailable — proceed without OG data
  }

  const tagsRaw = formData.get("tags") as string;
  const tags = tagsRaw
    ? tagsRaw
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  await supabase.from("links").insert({
    url,
    title: (formData.get("title") as string) || og.title,
    description: (formData.get("description") as string) || og.description,
    og_image: og.og_image,
    tags,
  });

  revalidatePath("/links");
  revalidatePath("/admin/links");
}

export async function deleteLink(formData: FormData) {
  const id = formData.get("id") as string;
  const supabase = await createServerClient();
  await supabase.from("links").delete().eq("id", id);
  revalidatePath("/links");
  revalidatePath("/admin/links");
}
