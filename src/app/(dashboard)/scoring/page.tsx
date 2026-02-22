"use client";

import useSWR from "swr";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ScoreBadge } from "@/components/scoring/score-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";
import Link from "next/link";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function ScoringPage() {
  const { data, isLoading } = useSWR("/api/benchmarks?sort=overallScore:desc&limit=50", fetcher);
  const benchmarks = data?.data || [];
  const scored = benchmarks.filter((b: { overallScore: number | null }) => b.overallScore !== null);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Skorlama</h1>
        <p className="text-sm text-gray-500 mt-1">
          AI ile skorlanmis {scored.length} benchmark
        </p>
      </div>

      {scored.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">Henuz skorlanmis benchmark yok.</p>
            <p className="text-sm text-gray-400 mt-1">
              Benchmark detay sayfasindan &quot;AI ile Skorla&quot; butonunu kullanin.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {scored.map((benchmark: {
            id: string;
            title: string;
            overallScore: number;
            category: { name: string };
            createdAt: string;
          }) => (
            <Link key={benchmark.id} href={`/benchmarks/${benchmark.id}`}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="flex items-center justify-between py-4">
                  <div>
                    <h3 className="font-medium text-gray-900">{benchmark.title}</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      {benchmark.category.name} - {formatDate(benchmark.createdAt)}
                    </p>
                  </div>
                  <ScoreBadge score={benchmark.overallScore} size="lg" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
