import { fetchActivities } from '@/lib/api-client/activities';
import { fetchEmissionFactors } from '@/lib/api-client/emission-factors';
import {
  aggregateByMonth,
  calcMonthOverMonthChange,
  calcTotalByType,
  calcTotalEmission,
  calculateActivities
} from '@/lib/calculations';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

export function useDashboardData(companyId: string) {
  const activitiesQuery = useQuery({
    queryKey: ['activities', companyId],
    queryFn: () => fetchActivities(companyId)
  });

  const factorsQuery = useQuery({
    queryKey: ['emissionFactors'],
    queryFn: fetchEmissionFactors,
    staleTime: Infinity // 배출계수는 자주 변하지 않음
  });

  const isLoading = activitiesQuery.isPending || factorsQuery.isPending;
  const isError = activitiesQuery.isError || factorsQuery.isError;
  const error = activitiesQuery.error ?? factorsQuery.error;

  const dashboardData = useMemo(() => {
    if (!activitiesQuery.data || !factorsQuery.data) {
      return null;
    }

    const { calculated, unmatched } = calculateActivities(
      activitiesQuery.data,
      factorsQuery.data
    );

    const monthlySummaries = aggregateByMonth(calculated);
    const mom = calcMonthOverMonthChange(monthlySummaries);
    const totalEmission = calcTotalEmission(monthlySummaries);
    const totalByType = calcTotalByType(monthlySummaries);

    return {
      monthlySummaries,
      mom,
      totalEmission,
      totalByType,
      unmatched
    };
  }, [activitiesQuery.data, factorsQuery.data]);

  if (isLoading || isError || !dashboardData) {
    return { isLoading, isError, error, data: null };
  }

  return {
    isLoading: false,
    isError: false,
    error: null,
    data: dashboardData
  };
}
