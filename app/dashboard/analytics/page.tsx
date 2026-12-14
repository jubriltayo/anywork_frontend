"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { AnalyticsService } from "@/lib/services/analytics";
import type { Analytics } from "@/lib/types/api";
import Link from "next/link";
import { ArrowLeft, Eye, FileText, TrendingUp, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
      <main className="bg-background min-h-screen pt-24 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="space-y-6">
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
      <main className="bg-background min-h-screen pt-24 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          <EmptyState title="Unable to load analytics" description={error} />
        </div>
      </main>
    );
  }

  return (
    <main className="bg-background min-h-screen pt-24 pb-20 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/dashboard"
            className="w-9 h-9 rounded-card border border-border bg-surface flex items-center justify-center text-text-muted hover:text-primary hover:border-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold text-text tracking-tight">
              Analytics
            </h1>
            <p className="text-text-muted text-sm">
              Job performance and candidate engagement
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <AnalyticsStatCard title="Total views" value={totalViews.toLocaleString()} icon={<Eye className="w-5 h-5" />} />
          <AnalyticsStatCard title="Total applications" value={totalApps} icon={<FileText className="w-5 h-5" />} />
          <AnalyticsStatCard title="Conversion rate" value={`${convRate}%`} accent icon={<TrendingUp className="w-5 h-5" />} />
        </div>

        <div className="rounded-card border border-border bg-surface shadow-soft overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-5 border-b border-border">
            <BarChart3 className="w-4 h-4 text-text-muted" />
            <h2 className="font-display font-bold text-text">Daily breakdown</h2>
          </div>

          {analytics.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <BarChart3 className="w-10 h-10 text-text-muted-soft mb-3" />
              <p className="text-text-muted text-sm">No analytics data yet</p>
              <p className="text-text-muted-soft text-xs mt-1">
                Data appears once your jobs receive views
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr>
                    {["Date", "Views", "Applications", "Conversion"].map((h) => (
                      <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider border-b border-border">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {analytics.map((item) => {
                    const conv = item.views > 0 ? ((item.applications / item.views) * 100).toFixed(1) : "0.0";
                    return (
                      <tr key={item.analytics_id} className="hover:bg-muted/50 transition-colors">
                        <td className="px-6 py-4 text-text-muted text-sm">
                          {formatDate(item.date)}
                        </td>
                        <td className="px-6 py-4 text-text text-sm font-semibold">{item.views}</td>
                        <td className="px-6 py-4 text-text text-sm font-semibold">{item.applications}</td>
                        <td className="px-6 py-4">
                          <span className={`text-sm font-bold ${parseFloat(conv) > 5 ? "text-success" : "text-text-muted-soft"}`}>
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
    <div className={`rounded-lg border p-6 ${accent ? "border-primary/20 bg-primary/5" : "border-border bg-surface"}`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-text font-semibold text-sm uppercase tracking-wider mb-1">{title}</p>
          <p className={`text-text font-black text-2xl tracking-tight ${accent ? "text-primary" : "text-text"}`}>{value}</p>
        </div>
        <div className={`rounded p-2 ${accent ? "bg-primary/10 text-primary" : "bg-muted/50 text-text-muted"}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
