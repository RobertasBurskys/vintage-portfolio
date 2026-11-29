import { notFound } from "next/navigation";
import Link from "next/link";
import { getItem } from "@/lib/data";
export default async function ItemPage({ params }: { params: Promise<{slug:string;item:string}> }) {
  const {slug,item} = await params; const result = await getItem(slug,item);
  if (!result) notFound(); const {collection, item:piece} = result;
  const photos = [piece.main_image, ...(piece.images || [])].filter(Boolean) as string[];
  return <main className="page-shell"><div className="breadcrumb"><Link href="/collections">Collections</Link> / <Link href={`/collections/${collection.slug}`}>{collection.title}</Link> / {piece.title}</div>
    <article className="detail-layout"><div className="detail-gallery">{photos.length ? photos.map((src,i)=><img src={src} alt={`${piece.title} — view ${i+1}`} key={src+i}/>) : <div className="image-placeholder">LIUSTRA</div>}</div>
      <div className="detail-copy"><p className="eyebrow">FROM THE LIUSTRA ARCHIVE</p><h1>{piece.title}<span>.</span></h1>
        {piece.year_period && <p className="detail-period">{piece.year_period}</p>}
        {piece.description && <div className="detail-description">{piece.description.split("\n").map((line,i)=><p key={i}>{line}</p>)}</div>}
        <div className="spec-list">{[["Origin",piece.origin],["Material",piece.material],["Dimensions",piece.dimensions]].filter(x=>x[1]).map(([k,v])=><div key={k as string}><span>{k}</span><b>{v}</b></div>)}</div>
        <Link className="text-link" href="/contact">Enquire about this piece ↗</Link>
      </div></article>
  </main>;
}
