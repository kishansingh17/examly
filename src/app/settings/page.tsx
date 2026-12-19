import type { Metadata } from "next";
import { SettingsView } from "@/components/settings-view";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-[1080px] px-5 py-14 sm:px-6 md:py-20">
      <SettingsView />
    </div>
  );
}
