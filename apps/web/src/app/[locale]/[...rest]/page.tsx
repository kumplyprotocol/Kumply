import { notFound } from "next/navigation";

// Any path without a page of its own lands here and gets the branded 404 (not-found.tsx).
export default function CatchAllPage() {
  notFound();
}
