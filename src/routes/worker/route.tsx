import { createFileRoute, Outlet } from "@tanstack/react-router";
import { TenantShell } from "@/components/tenant/tenant-shell";
import { requireAccess } from "@/lib/route-guards";
import { hasCapability } from "@/lib/roles";

/** The worker portal: the repairs assigned to the signed-in worker. */
export const Route = createFileRoute("/worker")({
  ssr: false,
  beforeLoad: () => {
    requireAccess((profile) => hasCapability(profile, "worker_portal"));
  },
  component: () => (
    <TenantShell portal="worker">
      <Outlet />
    </TenantShell>
  ),
});
