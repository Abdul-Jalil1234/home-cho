import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Content studio",
  description: "Sanity Studio",
};

const RootLayout = ({ children }: { children: ReactNode }) => {
  return <>{children}</>;
};

export default RootLayout;
