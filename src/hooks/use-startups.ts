import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getStartups,
  createStartup,
  updateStartup,
  deleteStartup,
} from "@/lib/api/startups.functions";
import { toast } from "sonner";

export function useStartups() {
  return useQuery({
    queryKey: ["startups"],
    queryFn: () => getStartups(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateStartup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      name: string;
      tagline?: string;
      industry?: string;
      stage?: "idea" | "validation" | "mvp" | "early_revenue";
      website?: string;
    }) => createStartup({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["startups"] });
      toast.success("Startup created!");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateStartup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      id: string;
      name?: string;
      tagline?: string;
      industry?: string;
      stage?: "idea" | "validation" | "mvp" | "early_revenue";
      website?: string;
    }) => updateStartup({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["startups"] });
      toast.success("Startup updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteStartup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteStartup({ data: { id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["startups"] });
      toast.success("Startup deleted");
    },
  });
}
