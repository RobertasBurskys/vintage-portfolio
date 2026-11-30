import { createClient } from "@/lib/supabase/server";

export type Collection = {
  id: string; title: string; slug: string; description: string | null;
  cover_image: string | null; is_published: boolean; sort_order: number;
};
export type Item = {
  id: string; collection_id: string; title: string; slug: string;
  description: string | null; year_period: string | null; origin: string | null;
  material: string | null; dimensions: string | null; main_image: string | null;
  images: string[]; is_published: boolean; is_featured: boolean; sort_order: number;
};

export function getCollectionImageMap(items: Item[], limit = 4) {
  const imagesByCollection = new Map<string, string[]>();

  for (const item of items) {
    const images = imagesByCollection.get(item.collection_id) ?? [];
    const sources = [item.main_image, ...item.images].filter(
      (source): source is string => Boolean(source),
    );

    for (const source of sources) {
      if (images.length >= limit) break;
      if (!images.includes(source)) images.push(source);
    }

    imagesByCollection.set(item.collection_id, images);
  }

  return imagesByCollection;
}

export async function getCollections(publishedOnly = true) {
  const supabase = await createClient();
  let query = supabase.from("collections").select("*").order("sort_order").order("created_at", { ascending: false });
  if (publishedOnly) query = query.eq("is_published", true);
  const { data, error } = await query;
  if (error) {
    console.error("SUPABASE ERROR:", {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
    });

    throw new Error(
      `Supabase error: ${error.message} | Code: ${error.code} | Details: ${error.details}`,
    );
  }

  return (data ?? []) as Collection[];
}
export async function getCollection(slug: string, publishedOnly = true) {
  const supabase = await createClient();
  const query = supabase.from("collections").select("*").eq("slug", slug).maybeSingle();
  const { data, error } = await query;
  if (error) {
    console.error("Failed to fetch collection:", error);
    throw new Error(`Failed to fetch collection: ${error.message}`);
  }
  if (!data || (publishedOnly && !data.is_published)) return null;
  return data as Collection;
}
export async function getItems(collectionId?: string, publishedOnly = true) {
  const supabase = await createClient();
  let query = supabase.from("items").select("*").order("sort_order").order("created_at", { ascending: false });
  if (collectionId) query = query.eq("collection_id", collectionId);
  if (publishedOnly) query = query.eq("is_published", true);
  const { data, error } = await query;
  if (error) {
    console.error("Failed to fetch items:", error);
    throw new Error(`Failed to fetch items: ${error.message}`);
  }
  return (data ?? []) as Item[];
}
export async function getItem(collectionSlug: string, itemSlug: string) {
  const collection = await getCollection(collectionSlug);
  if (!collection) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("items").select("*")
    .eq("collection_id", collection.id).eq("slug", itemSlug).eq("is_published", true).maybeSingle();
  if (error) {
    console.error("Failed to fetch item:", error);
    throw new Error(`Failed to fetch item: ${error.message}`);
  }
  if (!data) return null;
  return { collection, item: data as Item };
}
