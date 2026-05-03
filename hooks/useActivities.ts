import {
  createActivities,
  createActivity,
  deleteActivity,
  getActivities
} from '@/lib/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Activity } from '@/types/domain';

export function useActivities(companyId: string) {
  return useQuery({
    queryKey: ['activities', companyId],
    queryFn: () => getActivities(companyId)
  });
}

export function useCreateActivity(companyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Omit<Activity, 'id' | 'yearMonth'>) =>
      createActivity(input),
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
      createActivities(input),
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
    mutationFn: (id: string) => deleteActivity(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['activities', companyId]
      });
    }
  });
}
