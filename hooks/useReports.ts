import {
  createReportRequest,
  deleteReportRequest,
  fetchReports,
  updateReportRequest
} from '@/lib/api-client/reports';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Post } from '@/types/domain';

export function useReports(companyId: string) {
  return useQuery({
    queryKey: ['posts', companyId],
    queryFn: () => fetchReports(companyId)
  });
}

export function useCreateReport(companyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Omit<Post, 'id'>) => createReportRequest(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['posts', companyId] });
    }
  });
}

export function useUpdateReport(companyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input
    }: {
      id: string;
      input: Partial<Omit<Post, 'id'>>;
    }) => updateReportRequest(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['posts', companyId] });
    }
  });
}

export function useDeleteReport(companyId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteReportRequest(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['posts', companyId] });
    }
  });
}
