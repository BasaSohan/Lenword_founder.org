import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getQuestionnaire, saveQuestionnaireSection } from "@/lib/api/questionnaire.functions";
import { toast } from "sonner";

export function useQuestionnaire(startup_id: string) {
  return useQuery({
    queryKey: ["questionnaire", startup_id],
    queryFn: () => getQuestionnaire({ data: { startup_id } }),
    enabled: !!startup_id,
    staleTime: 30 * 1000,
  });
}

export function useSaveSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      startup_id: string;
      section: number;
      data: Record<string, unknown>;
      is_final: boolean;
    }) => saveQuestionnaireSection({ data: payload }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["questionnaire", variables.startup_id] });
      toast.success("Section saved");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
