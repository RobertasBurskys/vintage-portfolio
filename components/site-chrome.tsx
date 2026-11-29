import Link from "next/link";
export function SiteHeader() {
  return <header className="site-header"><Link href="/" className="wordmark">LIUSTRA<span>®</span></Link>
    <nav><Link href="/collections">Collections</Link><Link href="/about">Our story</Link><Link href="/contact">Enquiries</Link></nav>
    <Link href="/admin" className="admin-link">Private access ↗</Link></header>;
}
export function SiteFooter() {
  return <footer className="site-footer"><Link href="/" className="wordmark">LIUSTRA<span>®</span></Link>
    <p>A considered archive of objects with a past.</p><div><Link href="/collections">Collections</Link><Link href="/contact">Contact</Link></div>
    <small>© {new Date().getFullYear()} LIUSTRA. All rights reserved.</small></footer>;
}
