"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/baroque", label: "Agents" },
  { href: "/strawhat", label: "Straw Hats" },
];

export default function Navbar() {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary" className="nav">
      <Link href="/" className="nav-home">Baroque Works</Link>
      <div>
        {links.map((link) => (
          <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined}>
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
