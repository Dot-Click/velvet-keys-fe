import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/components/auth-provider";
import { hasErrorCode } from "@/lib/apiClient";
import { assertOnline } from "@/lib/pwa";
import { filesService, workerPortalService } from "@/services/ops-service";
import type { WorkerTicketDetail, WorkerTicketView } from "@/types/ops";

/** Query keys sit under "panel-data" so every panel write refreshes them too. */
function useWorkerKey(...parts: string[]) {
  const { session } = useAuth();
  const profile = session?.profile;
  return {
    key: ["panel-data", profile?.accountId ?? "", "worker", profile?.id ?? "", ...parts],
    enabled: profile?.role === "worker",
  };
}

/** The signed-in worker's counters and their manager's contact. */
export function useWorkerHome() {
  const { key, enabled } = useWorkerKey("home");
  return useQuery({ queryKey: key, queryFn: () => workerPortalService.home(), enabled });
}

/** The repairs assigned to the signed-in worker: open ones (most urgent first) or resolved. */
export function useWorkerTickets(view: WorkerTicketView) {
  const { key, enabled } = useWorkerKey("tickets", view);
  return useQuery({
    queryKey: key,
    queryFn: () => workerPortalService.tickets(view, 1, 50),
    enabled,
  });
}

/** One assigned repair with photos and activity; null once it is gone or no longer theirs. */
export function useWorkerTicket(id: string) {
  const { key, enabled } = useWorkerKey("ticket", id);
  return useQuery({
    queryKey: key,
    queryFn: async (): Promise<WorkerTicketDetail | null> => {
      try {
        return await workerPortalService.ticket(id);
      } catch (error) {
        if (hasErrorCode(error, "TICKET_NOT_FOUND")) return null;
        throw error;
      }
    },
    enabled,
  });
}

function useWorkerMutation<TInput>(write: (input: TInput) => Promise<WorkerTicketDetail>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: TInput) => {
      assertOnline();
      return write(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["panel-data"] });
    },
  });
}

export function useWorkerStatusChange(ticketId: string) {
  return useWorkerMutation((input: { status: "in_progress" | "resolved"; note?: string }) =>
    workerPortalService.changeStatus(ticketId, input),
  );
}

export function useWorkerNote(ticketId: string) {
  return useWorkerMutation((note: string) => workerPortalService.addNote(ticketId, note));
}

/**
 * Uploads the picked photos straight to storage and attaches them to the repair. Photos that
 * fail to upload are skipped (reported in `failed`) so the others still get attached.
 */
export function useWorkerPhotos(ticketId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (files: File[]) => {
      assertOnline();
      const fileIds: string[] = [];
      let failed = 0;
      let lastError: unknown = null;
      for (const file of files) {
        try {
          fileIds.push(await filesService.upload(file, "ticket_photo"));
        } catch (error) {
          failed += 1;
          lastError = error;
        }
      }
      if (fileIds.length === 0) throw lastError ?? new Error("UPLOAD_FAILED");
      const ticket = await workerPortalService.addPhotos(ticketId, fileIds);
      return { ticket, failed };
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["panel-data"] });
    },
  });
}
