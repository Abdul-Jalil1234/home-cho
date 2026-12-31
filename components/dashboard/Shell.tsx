"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Container from "@/components/Container";

export default function Shell({ title, links, children }: { title: string; links: [string, string][]; children: ReactNode }) {
  const path = usePathname();
  return (
    <Container className="py-6 space-y-4">
      <p className="text-xl font-bold text-shop_dark_green">{title}</p>
      <nav aria-label={title} className="flex gap-2 overflow-x-auto pb-1">
        {links.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            aria-current={path === href ? "page" : undefined}
            className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold ${path === href ? "bg-gradient-to-r from-shop_light_green to-shop_dark_green text-white" : "bg-white border"}`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="bg-white rounded-2xl shadow-xl border border-shop_light_green/10 p-4 sm:p-6">{children}</div>
    </Container>
  );
}
