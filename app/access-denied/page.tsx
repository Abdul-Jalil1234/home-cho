import Link from "next/link";

export default function AccessDenied() {
  return (
    <div className="max-w-md mx-auto py-24 px-4 text-center space-y-4">
      <h1 className="text-2xl font-bold">Access denied</h1>
      <p className="text-light-color">This area is for the restaurant owner only.</p>
      <Link href="/" className="text-shop_light_green font-semibold">Back to home</Link>
    </div>
  );
}
