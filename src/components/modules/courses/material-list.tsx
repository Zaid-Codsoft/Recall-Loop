import { FileAudio, FileText, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MaterialStatusBadge } from "@/components/modules/courses/material-status-badge";
import { deleteMaterialAction, retryMaterialProcessingAction } from "@/lib/actions/materials";
import type { Material } from "@/lib/types/database";

const TYPE_ICON = {
  pdf: FileText,
  text: FileText,
  audio: FileAudio,
} as const;

export function MaterialList({ materials, courseId }: { materials: Material[]; courseId: string }) {
  if (materials.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          No material uploaded yet. Add your first PDF, notes, or lecture recording above.
        </CardContent>
      </Card>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {materials.map((material) => {
        const Icon = TYPE_ICON[material.type];
        return (
          <li key={material.id}>
            <Card>
              <CardContent className="flex items-center justify-between gap-4 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <Icon className="size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{material.title}</p>
                    {material.status === "failed" && material.error_reason && (
                      <p className="truncate text-xs text-destructive">{material.error_reason}</p>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <MaterialStatusBadge status={material.status} />
                  {material.status === "failed" && (
                    <form action={retryMaterialProcessingAction.bind(null, material.id, courseId)}>
                      <Button type="submit" variant="ghost" size="icon" aria-label="Retry processing">
                        <RotateCcw className="size-4" />
                      </Button>
                    </form>
                  )}
                  <form action={deleteMaterialAction.bind(null, material.id, courseId)}>
                    <Button type="submit" variant="ghost" size="icon" aria-label="Delete material">
                      <Trash2 className="size-4" />
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
