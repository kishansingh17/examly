import { SettingsSkeleton } from "@/components/settings-view";

export default function SettingsLoading() {
  return (
    <div className="mx-auto max-w-[1080px] px-5 py-14 sm:px-6 md:py-20">
      <SettingsSkeleton />
    </div>
  );
}
