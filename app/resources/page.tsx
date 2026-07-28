import type { Metadata } from "next";

import { ResourcesListView } from "@/features/resources/resources-list-view";

export const metadata: Metadata = {
  title: "Resources",
  description:
    "Practical guides on getting more Google reviews, review card placement, and beauty business marketing.",
};

export default function ResourcesPage() {
  return <ResourcesListView />;
}
