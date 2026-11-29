import Link from "next/link";
import { getCollections, getItems } from "@/lib/data";
import { ItemCard } from "@/components/item-card";

export default async function Home() {
  const collections = await getCollections();
  const items = await getItems();
  const featured = items.filter(x => x.is_featured).slice(0, 4);
  const hero = collections[0];
  return <main>
    <section className="hero">
      <div className="hero-copy"><p className="eyebrow">AN ARCHIVE OF OBJECTS & STORIES</p>
        <h1>Some things<br/><em>only grow</em><br/>more beautiful.</h1>
        <p className="hero-intro">A considered collection of antiques and vintage objects, each carrying its own quiet history.</p>
        <Link className="text-link" href="/collections">Explore the collection <span>↗</span></Link>
      </div>
      <div className="hero-visual">{hero?.cover_image ? <img src={hero.cover_image} alt={hero.title}/> :
        <img src="https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1400&q=85" alt="An atmospheric still life of collected objects"/>}
        <span className="image-note">OBJECTS WITH A PAST · EST. MMXXIV</span></div>
    </section>
    <section className="section-block"><div className="section-heading"><div><p className="eyebrow">A CLOSER LOOK</p><h2>Selected pieces</h2></div><Link className="text-link" href="/collections">View all collections ↗</Link></div>
      {featured.length ? <div className="item-grid">{featured.map(item => {
        const collection = collections.find(c => c.id === item.collection_id);
        return collection ? <ItemCard key={item.id} item={item} collectionSlug={collection.slug}/> : null;
      })}</div> : <div className="empty-note">The archive is being carefully assembled. New pieces will appear here soon.</div>}
    </section>
    <section className="manifesto"><p className="eyebrow">THE LIUSTRA POINT OF VIEW</p><h2>Not simply old.<br/><em>Worth keeping.</em></h2><p>We believe the objects that surround us should mean something. This is a living archive of craftsmanship, character and enduring design.</p><Link className="text-link" href="/about">Discover our story ↗</Link></section>
    <section className="section-block collection-preview"><div className="section-heading"><div><p className="eyebrow">THE ARCHIVE</p><h2>Explore collections</h2></div></div>
      <div className="collection-grid">{collections.slice(0,3).map((c,i)=><Link href={`/collections/${c.slug}`} className="collection-tile" key={c.id}>
        {c.cover_image ? <img src={c.cover_image} alt={c.title}/> : <div className="image-placeholder">0{i+1}</div>}<span>0{i+1} / COLLECTION</span><h3>{c.title}</h3><p>{c.description || "Discover the collection"} ↗</p>
      </Link>)}</div>
    </section>
  </main>;
}
