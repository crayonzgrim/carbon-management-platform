'use client';

import { fetchEmissionFactors } from '@/lib/api-client/emission-factors';
import { useQuery } from '@tanstack/react-query';

export function EmissionFactorTable() {
  const { data: factors = [], isPending } = useQuery({
    queryKey: ['emissionFactors'],
    queryFn: fetchEmissionFactors,
    staleTime: Infinity
  });

  return (
    <section className="bg-card border border-border rounded-lg overflow-hidden">
      <div className="border-b border-border bg-muted/30 px-4 py-3">
        <h2 className="text-sm font-medium text-foreground">배출계수</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-fixed text-xs">
          <colgroup>
            <col className="w-1/3" />
            <col className="w-1/3" />
            <col className="w-1/3" />
          </colgroup>
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                항목
              </th>
              <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                계수
              </th>
              <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                단위
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isPending ? (
              <tr>
                <td
                  colSpan={3}
                  className="px-4 py-4 text-center text-muted-foreground"
                >
                  배출계수를 불러오는 중입니다
                </td>
              </tr>
            ) : (
              factors.map((factor) => (
                <tr key={factor.id} className="hover:bg-muted/20">
                  <td className="px-4 py-2.5 text-foreground truncate">
                    {factor.description}
                  </td>
                  <td className="px-4 py-2.5 text-foreground tabular-nums">
                    {factor.factor}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground whitespace-nowrap">
                    {factor.unit}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </section>
  );
}
