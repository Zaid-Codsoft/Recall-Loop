"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createCourseAction } from "@/lib/actions/courses";

const COLOR_PRESETS = ["#6366f1", "#ec4899", "#f59e0b", "#10b981", "#0ea5e9", "#8b5cf6"];

export function CreateCourseDialog() {
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState(COLOR_PRESETS[0]);
  const [state, formAction, pending] = useActionState(createCourseAction, { error: null });
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending && state.error === null) {
      setOpen(false);
      setColor(COLOR_PRESETS[0]);
    }
    wasPending.current = pending;
  }, [pending, state.error]);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="size-4" />
          New course
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form action={formAction}>
          <DialogHeader>
            <DialogTitle>Create a course</DialogTitle>
            <DialogDescription>Materials you upload will be organized under this course.</DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Course name</Label>
              <Input id="name" name="name" placeholder="Cell Biology 101" required maxLength={60} />
            </div>

            <div className="flex flex-col gap-2">
              <Label>Color</Label>
              <input type="hidden" name="color" value={color} />
              <div className="flex gap-2">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    aria-label={`Use color ${preset}`}
                    onClick={() => setColor(preset)}
                    className="size-7 rounded-full ring-offset-2 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 data-[selected=true]:ring-2 data-[selected=true]:ring-foreground"
                    data-selected={color === preset}
                    style={{ backgroundColor: preset }}
                  />
                ))}
              </div>
            </div>

            {state.error && <p className="text-sm text-destructive">{state.error}</p>}
          </div>

          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "Creating..." : "Create course"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
