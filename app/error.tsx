"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="max-w-md mx-auto py-24 px-4 text-center space-y-4">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="text-light-color">We could not load this page. Please try again.</p>
      <button onClick={reset} className="bg-shop_btn_dark_green text-white px-4 py-2 rounded-md font-semibold">Try again</button>
    </div>
  );
}
