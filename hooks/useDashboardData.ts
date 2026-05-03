import { fetchActivities } from '@/lib/api-client/activities';
import { getEmissionFactors } from '@/lib/api';
import {
  aggregateByMonth,
  calcMonthOverMonthChange,
  calcTotalByType,
  calcTotalEmission,
  calculateActivities
} from '@/lib/calculations';
import { useQuery } from '@tanstack/react-query';

export function useDashboardData(companyId: string) {
  const activitiesQuery = useQuery({
    queryKey: ['activities', companyId],
    queryFn: () => fetchActivities(companyId)
  });

  const factorsQuery = useQuery({
    queryKey: ['emissionFactors'],
    queryFn: getEmissionFactors,
    staleTime: Infinity // 배출계수는 자주 변하지 않음
  });

  const isLoading = activitiesQuery.isPending || factorsQuery.isPending;
  const isError = activitiesQuery.isError || factorsQuery.isError;
  const error = activitiesQuery.error ?? factorsQuery.error;

  if (isLoading || isError || !activitiesQuery.data || !factorsQuery.data) {
    return { isLoading, isError, error, data: null };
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
    isLoading: false,
    isError: false,
    error: null,
    data: {
      monthlySummaries,
      mom,
      totalEmission,
      totalByType,
      unmatched
    }
  };
}
