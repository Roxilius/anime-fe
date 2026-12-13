import type { Metadata } from "next";

import { HistoryPage } from "@/features/history/history-page";

export const metadata: Metadata = {
  title: "Riwayat",
  description: "Episode yang terakhir kamu buka di perangkat ini.",
  robots: { index: false },
};

export default HistoryPage;
