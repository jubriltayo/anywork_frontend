import { Suspense } from "react";
import SettingsPage from "@/components/settings/settings-page-content";

export default function SettingsPageRoute() {
  return (
    <Suspense fallback={
      <div className="bg-background min-h-screen pt-24 pb-20 px-6">
        <div className="max-w-2xl mx-auto flex flex-col items-center justify-center py-20">
          <div className="w-8 h-8 rounded-full border-2 border-border border-t-primary animate-spin" />
          <p className="text-text-muted text-sm mt-3">Loading settings…</p>
        </div>
      </div>
    }>
      <SettingsPage />
    </Suspense>
  );
}
