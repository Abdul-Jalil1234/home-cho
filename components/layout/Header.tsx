import Link from "next/link";
import Container from "@/components/Container";
import Logo from "@/components/common/Logo";
import { getViewer } from "@/lib/adminAuth";
import HeaderActions from "./HeaderActions";

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default async function Header() {
  const viewer = await getViewer();
  return (
    <header className="sticky top-0 z-40 py-2 sm:py-3 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <Logo />
          <nav aria-label="Main" className="order-3 w-full md:order-2 md:w-auto flex gap-5 overflow-x-auto text-sm font-semibold text-light-color">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="hover:text-shop_light_green hoverEffect whitespace-nowrap">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="order-2 md:order-3">
            <HeaderActions isAdmin={viewer?.isAdmin ?? false} />
          </div>
        </div>
      </Container>
    </header>
  );
}
