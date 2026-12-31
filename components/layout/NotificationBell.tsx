"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { toast } from "sonner";
import { siteConfig } from "@/config/site";

export default function NotificationBell() {
  const [count, setCount] = useState(0);
  const previous = useRef<number | null>(null);

  useEffect(() => {
    const seconds = siteConfig.realtime.notificationPollSeconds;
    const poll = async () => {
      if (document.hidden) return;
      const res = await fetch("/api/notifications?count=1", { cache: "no-store" }).catch(() => null);
      if (!res?.ok) return;
      const { count: next } = (await res.json()) as { count: number };
      if (previous.current !== null && next > previous.current) toast.info("You have a new notification");
      previous.current = next;
      setCount(next);
    };
    void poll();
    const timer = seconds > 0 ? setInterval(poll, seconds * 1000) : undefined;
    window.addEventListener("notifications:changed", poll);
    return () => {
      clearInterval(timer);
      window.removeEventListener("notifications:changed", poll);
    };
  }, []);

  return (
    <Link href="/account/notifications" aria-label={`Notifications, ${count} unread`} className="relative">
      <Bell className="w-5 h-5" />
      {count > 0 && (
        <span className="absolute -top-1.5 -right-2 bg-shop_btn_dark_green text-white rounded-full text-[10px] font-semibold min-w-4 h-4 px-1 flex items-center justify-center">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
