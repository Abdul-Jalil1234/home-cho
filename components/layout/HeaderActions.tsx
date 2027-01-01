"use client";

import Link from "next/link";
import { Show, UserButton } from "@clerk/nextjs";
import { Heart, LayoutDashboard, ShoppingBag, UserRound, Wallet } from "lucide-react";
import { useCart } from "@/store";
import { useMounted } from "@/components/useMounted";
import NotificationBell from "./NotificationBell";

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute -top-1.5 -right-2 bg-shop_btn_dark_green text-white rounded-full text-[10px] font-semibold min-w-4 h-4 px-1 flex items-center justify-center">
      {n > 9 ? "9+" : n}
    </span>
  );
}

export default function HeaderActions({ isAdmin }: { isAdmin: boolean }) {
  const mounted = useMounted();
  const cartCount = useCart((s) => s.items.reduce((t, i) => t + i.quantity, 0));
  const wishCount = useCart((s) => s.wishlist.length);
  return (
    <div className="flex items-center gap-4 text-shop_dark_green">
      <Link href="/wishlist" aria-label="Wishlist" className="relative">
        <Heart className="w-5 h-5" />
        {mounted && wishCount > 0 && <Badge n={wishCount} />}
      </Link>
      <Link href="/cart" aria-label="Cart" className="relative">
        <ShoppingBag className="w-5 h-5" />
        {mounted && cartCount > 0 && <Badge n={cartCount} />}
      </Link>
      <Show when="signed-in">
        <NotificationBell />
        <UserButton>
          <UserButton.MenuItems>
            <UserButton.Link label="My orders and details" href="/account" labelIcon={<UserRound className="w-4 h-4" />} />
            {isAdmin && <UserButton.Link label="Store admin" href="/admin" labelIcon={<LayoutDashboard className="w-4 h-4" />} />}
            {isAdmin && <UserButton.Link label="Stock and finance" href="/finance" labelIcon={<Wallet className="w-4 h-4" />} />}
          </UserButton.MenuItems>
        </UserButton>
      </Show>
      <Show when="signed-out">
        <Link href="/sign-in" className="bg-shop_btn_dark_green text-white px-3 py-1.5 rounded text-xs font-semibold">
          Sign In
        </Link>
      </Show>
    </div>
  );
}
