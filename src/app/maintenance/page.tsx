import type { Metadata } from "next";
import { MaintenanceView } from "@/components/MaintenanceView";

export const metadata: Metadata = {
  title: "Maintenance | DriveFace Finder",
  description: "Google Drive Face Finder is temporarily under maintenance.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function MaintenancePage() {
  return <MaintenanceView />;
}
