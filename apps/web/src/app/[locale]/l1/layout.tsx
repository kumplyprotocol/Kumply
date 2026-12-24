import { pageMetadata } from "@/lib/page-metadata";

// The page is a client component, so its metadata lives here.
export const generateMetadata = () => pageMetadata("/l1", "l1");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
