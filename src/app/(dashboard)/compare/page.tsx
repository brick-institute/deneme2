"use client";

import { useState } from "react";
import Image from "next/image";
import useSWR from "swr";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { ScoreBreakdown } from "@/components/scoring/score-breakdown";
import { ScoreBadge } from "@/components/scoring/score-badge";
import { Skeleton } from "@/components/ui/skeleton";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function ComparePage() {
  const [leftId, setLeftId] = useState("");
  const [rightId, setRightId] = useState("");

  const { data: benchmarksData, isLoading: loadingList } = useSWR(
    "/api/benchmarks?limit=100&sort=createdAt:desc",
    fetcher
  );
  const benchmarks = benchmarksData?.data || [];

  const { data: leftData } = useSWR(
    leftId ? `/api/benchmarks/${leftId}` : null,
    fetcher
  );
  const { data: rightData } = useSWR(
    rightId ? `/api/benchmarks/${rightId}` : null,
    fetcher
  );

  const left = leftData?.data;
  const right = rightData?.data;

  const options = benchmarks.map((b: { id: string; title: string }) => ({
    value: b.id,
    label: b.title,
  }));

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Karsilastir</h1>
        <p className="text-sm text-gray-500 mt-1">
          Iki benchmark&apos;i yan yana karsilastirin
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <Select
          options={options}
          placeholder="Sol benchmark secin..."
          value={leftId}
          onChange={(e) => setLeftId(e.target.value)}
        />
        <Select
          options={options}
          placeholder="Sag benchmark secin..."
          value={rightId}
          onChange={(e) => setRightId(e.target.value)}
        />
      </div>

      {(leftId || rightId) && (
        <div className="grid grid-cols-2 gap-6">
          {/* Left */}
          <div className="space-y-4">
            {left ? (
              <>
                <Card>
                  <div className="relative aspect-video bg-gray-100 rounded-t-xl overflow-hidden">
                    <Image
                      src={`/uploads/${left.imagePath}`}
                      alt={left.title}
                      fill
                      className="object-contain"
                      sizes="50vw"
                    />
                  </div>
                  <CardContent>
                    <h3 className="font-medium text-gray-900">{left.title}</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      {left.category.name}
                    </p>
                  </CardContent>
                </Card>
                {left.scores?.[0] && (
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <span className="font-semibold text-sm">Skor</span>
                      <ScoreBadge score={left.scores[0].overallScore} />
                    </CardHeader>
                    <CardContent>
                      <ScoreBreakdown score={left.scores[0]} />
                    </CardContent>
                  </Card>
                )}
              </>
            ) : leftId ? (
              <Skeleton className="h-80 w-full" />
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-400 border-2 border-dashed rounded-xl">
                Benchmark secin
              </div>
            )}
          </div>

          {/* Right */}
          <div className="space-y-4">
            {right ? (
              <>
                <Card>
                  <div className="relative aspect-video bg-gray-100 rounded-t-xl overflow-hidden">
                    <Image
                      src={`/uploads/${right.imagePath}`}
                      alt={right.title}
                      fill
                      className="object-contain"
                      sizes="50vw"
                    />
                  </div>
                  <CardContent>
                    <h3 className="font-medium text-gray-900">{right.title}</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      {right.category.name}
                    </p>
                  </CardContent>
                </Card>
                {right.scores?.[0] && (
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <span className="font-semibold text-sm">Skor</span>
                      <ScoreBadge score={right.scores[0].overallScore} />
                    </CardHeader>
                    <CardContent>
                      <ScoreBreakdown score={right.scores[0]} />
                    </CardContent>
                  </Card>
                )}
              </>
            ) : rightId ? (
              <Skeleton className="h-80 w-full" />
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-400 border-2 border-dashed rounded-xl">
                Benchmark secin
              </div>
            )}
          </div>
        </div>
      )}

      {!leftId && !rightId && (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg mb-2">Karsilastirmak icin benchmark secin</p>
          <p className="text-sm">Yukaridaki dropdownlardan iki benchmark secin.</p>
        </div>
      )}
    </div>
  );
}
