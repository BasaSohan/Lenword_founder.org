import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getReports,
  getReport,
  generateReport,
  getDashboardStats,
} from "@/lib/api/reports.functions";
import { toast } from "sonner";

export function useReports() {
  return useQuery({
    queryKey: ["reports"],
    queryFn: () => getReports(),
    staleTime: 2 * 60 * 1000,
  });
}

export function useReport(id: string) {
  return useQuery({
    queryKey: ["report", id],
    queryFn: () => getReport({ data: { id } }),
    enabled: !!id,
  });
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => getDashboardStats(),
    staleTime: 2 * 60 * 1000,
  });
}

export function useGenerateReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (startup_id: string) => generateReport({ data: { startup_id } }),
    onMutate: () => toast.loading("Generating AI validation report... (~30s)"),
    onSuccess: (data) => {
      toast.dismiss();
      toast.success("Validation report ready!");
      queryClient.invalidateQueries({ queryKey: ["reports"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      return data;
    },
    onError: (err: Error) => {
      toast.dismiss();
      toast.error(err.message);
    },
  });
}
