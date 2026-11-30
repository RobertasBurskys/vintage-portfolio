import Link from "next/link";
import { getCollections, getCollectionImageMap, getItems } from "@/lib/data";
import { CollectionImageGrid } from "@/components/collection-image-grid";
export const metadata = { title: "Collections" };
export default async function CollectionsPage() {
  const [collections, items] = await Promise.all([getCollections(), getItems()]);
  const imagesByCollection = getCollectionImageMap(items);
  return <main className="page-shell"><div className="page-intro"><p className="eyebrow">THE LIUSTRA ARCHIVE</p><h1>Collections<span>.</span></h1><p>A curated record of objects, eras and the stories that connect them.</p></div>
    {collections.length ? <div className="collection-grid collection-grid-large">{collections.map((c,i)=><Link href={`/collections/${c.slug}`} className="collection-tile" key={c.id}>
      <CollectionImageGrid images={imagesByCollection.get(c.id) ?? []} title={c.title} placeholder={`0${i+1}`} />
      <span>COLLECTION / {String(i+1).padStart(2,"0")}</span><h2>{c.title}</h2><p>{c.description || "Explore the collection"} ↗</p>
    </Link>)}</div> : <div className="empty-note">The collection is taking shape. Please return soon.</div>}
  </main>;
}
