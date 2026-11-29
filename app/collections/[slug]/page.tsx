import { notFound } from "next/navigation";
import Link from "next/link";
import { getCollection, getItems } from "@/lib/data";
import { ItemCard } from "@/components/item-card";
export default async function CollectionPage({ params }: { params: Promise<{slug:string}> }) {
  const {slug} = await params; const collection = await getCollection(slug);
  if (!collection) notFound();
  const items = await getItems(collection.id);
  return <main className="page-shell"><div className="breadcrumb"><Link href="/collections">Collections</Link> / {collection.title}</div>
    <section className="collection-hero">{collection.cover_image && <img src={collection.cover_image} alt={collection.title}/>}
      <div><p className="eyebrow">THE LIUSTRA ARCHIVE / COLLECTION</p><h1>{collection.title}<span>.</span></h1><p>{collection.description}</p></div>
    </section>
    <div className="section-heading listing-heading"><div><p className="eyebrow">THE OBJECTS</p><h2>Within this collection</h2></div><span className="count-label">{items.length} {items.length === 1 ? "OBJECT" : "OBJECTS"}</span></div>
    {items.length ? <div className="item-grid">{items.map(item=><ItemCard key={item.id} item={item} collectionSlug={collection.slug}/>)}</div> : <div className="empty-note">Pieces from this collection will be added shortly.</div>}
  </main>;
}
