export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="flex justify-center py-24">
      <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-shop_light_green" />
    </div>
  );
}
