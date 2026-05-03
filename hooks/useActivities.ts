import {
  createActivitiesRequest,
  createActivityRequest,
  deleteActivityRequest,
  fetchActivities
} from '@/lib/api-client/activities';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Activity } from '@/types/domain';

export function useActivities(companyId: string) {
  return useQuery({
    queryKey: ['activities', companyId],
    queryFn: () => fetchActivities(companyId)
  });
}

export function useCreateActivity(companyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Omit<Activity, 'id' | 'yearMonth'>) =>
      createActivityRequest(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['activities', companyId]
      });
    }
  });
}

export function useImportActivities(companyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: readonly Omit<Activity, 'id' | 'yearMonth'>[]) =>
      createActivitiesRequest(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['activities', companyId]
      });
    }
  });
}

export function useDeleteActivity(companyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteActivityRequest(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['activities', companyId]
      });
    }
  });
}
