import type { Metadata } from "next";

// Idea photos are often screenshots from other people's posts: keep them out of search engines.
export const metadata: Metadata = {
  title: "Recipe ideas",
  robots: { index: false, follow: false },
};

export default function IdeasLayout({ children }: { children: React.ReactNode }) {
  return children;
}
