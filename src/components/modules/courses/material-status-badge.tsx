import { Badge } from "@/components/ui/badge";
import type { MaterialStatus } from "@/lib/types/database";

const STATUS_CONFIG: Record<MaterialStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-muted text-muted-foreground" },
  processing: { label: "Processing...", className: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400" },
  ready: {
    label: "Ready",
    className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",
  },
  failed: { label: "Failed", className: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400" },
};

export function MaterialStatusBadge({ status }: { status: MaterialStatus }) {
  const config = STATUS_CONFIG[status];
  return <Badge className={config.className}>{config.label}</Badge>;
}
