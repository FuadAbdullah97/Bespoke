import type { Metadata } from "next";

import { TemplateGalleryView } from "@/features/templates/template-gallery-view";

export const metadata: Metadata = {
  title: "Templates",
  description: "Browse Bespoke's full library of print-ready Google Review card templates.",
};

export default function TemplatesPage() {
  return <TemplateGalleryView />;
}
