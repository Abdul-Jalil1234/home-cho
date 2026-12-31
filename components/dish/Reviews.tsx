"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/client-api";

export type Review = { _id: string; author: string; rating: number; comment?: string };

const Stars = ({ n }: { n: number }) => (
  <span role="img" aria-label={`${n} out of 5`} className="inline-flex">
    {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`w-4 h-4 ${i <= n ? "fill-shop_orange text-shop_orange" : "text-gray-300"}`} />)}
  </span>
);

export default function Reviews({ dishId, reviews, isAdmin }: { dishId: string; reviews: Review[]; isAdmin: boolean }) {
  const { isSignedIn } = useUser();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const send = async (fn: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await fn();
      toast.success(done);
      router.refresh();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    void send(() => api("/api/reviews", "POST", { dishId, rating: f.get("rating"), comment: f.get("comment") }), "Thank you for your review");
  };

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-shop_dark_green">Reviews</h2>
      {reviews.length === 0 && <p className="text-sm text-light-color">No reviews yet.</p>}
      {reviews.map((r) => (
        <div key={r._id} className="rounded-xl border bg-white p-4 text-sm">
          <p className="flex gap-2 items-center font-semibold">{r.author} <Stars n={r.rating} /></p>
          {r.comment && <p className="text-light-color">{r.comment}</p>}
          {isAdmin && (
            <button type="button" disabled={busy} className="text-xs text-red-600" onClick={() => window.confirm("Delete this review?") && send(() => api(`/api/admin/reviews/${r._id}`, "DELETE"), "Deleted")}>Delete</button>
          )}
        </div>
      ))}
      {isSignedIn ? (
        <form onSubmit={submit} className="max-w-md space-y-2 text-sm">
          <label className="block font-semibold">Your rating
            <select name="rating" defaultValue="5" className="mt-1 block rounded-md border px-3 py-2 font-normal">{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select>
          </label>
          <label className="block font-semibold">Comment<textarea name="comment" maxLength={500} rows={3} className="mt-1 w-full rounded-md border px-3 py-2 font-normal" /></label>
          <button disabled={busy} className="rounded-md bg-shop_btn_dark_green px-4 py-2 font-semibold text-white disabled:opacity-60">Send review</button>
        </form>
      ) : (
        <Link href="/sign-in" className="text-sm font-semibold text-shop_light_green">Sign in to leave a review</Link>
      )}
    </section>
  );
}
