import Link from "next/link";
import type { Item } from "@/lib/data";
export function ItemCard({ item, collectionSlug }: { item: Item; collectionSlug: string }) {
  return <Link href={`/collections/${collectionSlug}/${item.slug}`} className="item-card">
    <div className="item-image">{item.main_image ? <img src={item.main_image} alt={item.title} /> : <div className="image-placeholder">LIUSTRA</div>}</div>
    <div className="item-meta"><h3>{item.title}</h3><span>{item.year_period || "From the archive"}</span></div>
  </Link>;
}
