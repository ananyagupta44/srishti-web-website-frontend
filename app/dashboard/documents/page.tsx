import type { Metadata } from "next";
import DocumentsView from "./DocumentsView";

export const metadata: Metadata = { title: "My reports | Srishti Hospital" };

export default function DocumentsPage() {
  return <DocumentsView />;
}