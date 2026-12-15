"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { AnalyticsService } from "@/lib/services/analytics";
import type { Analytics } from "@/lib/types/api";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/utils";

export default function AnalyticsPage() {
  const { requireAuth } = useAuth();
  const [analytics, setAnalytics] = useState<Analytics[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!requireAuth()) return;
    (async () => {
      try {
        const res = await AnalyticsService.getAnalytics();
        setAnalytics(res.results);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load analytics");
      } finally {
        setLoading(false);
      }
    })();
  }, [requireAuth]);

  const totalViews = analytics.reduce((sum: number, a: Analytics) => sum + a.views, 0);
  const totalApps = analytics.reduce((sum: number, a: Analytics) => sum + a.applications, 0);
  const convRate = totalViews > 0 ? ((totalApps / totalViews) * 100).toFixed(1) : "0.0";

  if (loading) {
    return (
      <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
        <div className="max-w-4xl mx-auto">
          <div className="space-y-16">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-card border border-border bg-surface/50" />
            ))}
            <div className="h-64 animate-pulse rounded-card border border-border bg-surface/50" />
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
        <div className="max-w-4xl mx-auto">
          <EmptyState title="Unable to load analytics" description={error} />
        </div>
      </main>
    );
  }

  return (
    <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-32">
          <Link
            href="/dashboard"
            className="w-9 h-9 rounded-card border border-border bg-surface flex items-center justify-center text-text-muted hover:text-primary hover:border-primary transition-colors duration-150 ease-out"
          >
            <Icon name="arrow_back" size="18px" />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold text-text tracking-tight">
              Analytics
            </h1>
            <p className="font-body text-body-sm text-text-muted">
              Job performance and candidate engagement
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-16 mb-48">
          <AnalyticsStatCard title="Total views" value={totalViews.toLocaleString()} icon={<Icon name="visibility" size="20px" />} />
          <AnalyticsStatCard title="Total applications" value={totalApps} icon={<Icon name="assignment" size="20px" />} />
          <AnalyticsStatCard title="Conversion rate" value={`${convRate}%`} accent icon={<Icon name="trending_up" size="20px" />} />
        </div>

        <div className="rounded-card border border-border bg-surface shadow-soft overflow-hidden">
          <div className="flex items-center gap-4 px-32 py-24 border-b border-border">
            <Icon name="bar_chart" size="20px" className="text-text-muted" />
            <h2 className="font-display font-bold text-text">Daily breakdown</h2>
          </div>

          {analytics.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-80 text-center">
              <Icon name="bar_chart" size="32px" className="text-text-muted mb-16" />
              <p className="font-body text-body-sm text-text-muted">No analytics data yet</p>
              <p className="font-body text-body-xs text-text-muted mt-1">
                Data appears once your jobs receive views
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr>
                    {["Date", "Views", "Applications", "Conversion"].map((h) => (
                      <th key={h} className="px-24 py-12 text-left text-text font-sm font-semibold text-text-muted uppercase tracking-wider border-b border-border">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {analytics.map((item) => {
                    const conv = item.views > 0 ? ((item.applications / item.views) * 100).toFixed(1) : "0.0";
                    return (
                      <tr key={item.analytics_id} className="hover:bg-surface/50 transition-colors duration-150 ease-out">
                        <td className="px-24 py-16 font-body text-body-sm text-text-muted">
                          {formatDate(item.date)}
                        </td>
                        <td className="px-24 py-16 font-body text-body-sm text-text font-semibold">{item.views}</td>
                        <td className="px-24 py-16 font-body text-body-sm text-text font-semibold">{item.applications}</td>
                        <td className="px-24 py-16">
                          <span className={`font-text text-sm font-bold ${parseFloat(conv) > 5 ? "text-success" : "text-text-muted"}`}>
                            {conv}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function AnalyticsStatCard({ title, value, icon, accent }: { title: string; value: string | number; icon: React.ReactNode; accent?: boolean }) {
  return (
    <div className={`rounded-lg border p-24 ${accent ? "border-primary/20 bg-primary/5" : "border-border bg-surface"}`}>
      <div className="flex items-start justify-between mb-16">
        <div>
          <p className="font-text font-sm text-text uppercase tracking-wider mb-1">{title}</p>
          <p className={`font-display font-bold text-xl tracking-tight ${accent ? "text-primary" : "text-text"}`}>{value}</p>
        </div>
        <div className={`rounded p-2 ${accent ? "bg-primary/10 text-primary" : "bg-muted/50 text-text-muted"}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
