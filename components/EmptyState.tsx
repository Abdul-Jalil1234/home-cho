import Link from "next/link";

export default function EmptyState({ title, text, href, action }: { title: string; text?: string; href?: string; action?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center space-y-2">
      <p className="font-semibold text-dark-color">{title}</p>
      {text && <p className="text-sm text-light-color">{text}</p>}
      {href && action && (
        <Link href={href} className="inline-block mt-2 bg-shop_btn_dark_green text-white px-4 py-2 rounded-md text-sm font-semibold">
          {action}
        </Link>
      )}
    </div>
  );
}
