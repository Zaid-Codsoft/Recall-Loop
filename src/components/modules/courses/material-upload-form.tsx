"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { uploadFileMaterialAction, uploadTextMaterialAction } from "@/lib/actions/materials";

function useToastOnResult(state: { error: string | null }, pending: boolean, successMessage: string) {
  const wasPending = useRef(false);
  useEffect(() => {
    if (wasPending.current && !pending) {
      if (state.error) {
        toast.error(state.error);
      } else {
        toast.success(successMessage);
      }
    }
    wasPending.current = pending;
  }, [pending, state.error, successMessage]);
}

export function MaterialUploadForm({ courseId }: { courseId: string }) {
  const [textState, textAction, textPending] = useActionState(uploadTextMaterialAction, { error: null });
  const [pdfState, pdfAction, pdfPending] = useActionState(uploadFileMaterialAction, { error: null });
  const [audioState, audioAction, audioPending] = useActionState(uploadFileMaterialAction, { error: null });

  useToastOnResult(textState, textPending, "Notes added - questions are ready.");
  useToastOnResult(pdfState, pdfPending, "PDF processed - questions are ready.");
  useToastOnResult(audioState, audioPending, "Audio processed (mock transcript) - questions are ready.");

  return (
    <Tabs defaultValue="text">
      <TabsList>
        <TabsTrigger value="text">Paste notes</TabsTrigger>
        <TabsTrigger value="pdf">Upload PDF</TabsTrigger>
        <TabsTrigger value="audio">Upload audio</TabsTrigger>
      </TabsList>

      <TabsContent value="text" className="flex flex-col gap-3">
        <form action={textAction} className="flex flex-col gap-3">
          <input type="hidden" name="courseId" value={courseId} />
          <div className="flex flex-col gap-2">
            <Label htmlFor="text-title">Title</Label>
            <Input id="text-title" name="title" placeholder="Lecture 4: Cellular Respiration" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="text-content">Notes</Label>
            <Textarea id="text-content" name="textContent" rows={8} placeholder="Paste your lecture notes here..." required />
          </div>
          {textState.error && <p className="text-sm text-destructive">{textState.error}</p>}
          <Button type="submit" disabled={textPending} className="self-start">
            {textPending ? "Generating questions..." : "Generate questions"}
          </Button>
        </form>
      </TabsContent>

      <TabsContent value="pdf" className="flex flex-col gap-3">
        <form action={pdfAction} className="flex flex-col gap-3">
          <input type="hidden" name="courseId" value={courseId} />
          <input type="hidden" name="type" value="pdf" />
          <div className="flex flex-col gap-2">
            <Label htmlFor="pdf-title">Title</Label>
            <Input id="pdf-title" name="title" placeholder="Lecture slides - Week 3" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="pdf-file">PDF file</Label>
            <Input id="pdf-file" name="file" type="file" accept="application/pdf" required />
          </div>
          {pdfState.error && <p className="text-sm text-destructive">{pdfState.error}</p>}
          <Button type="submit" disabled={pdfPending} className="self-start">
            {pdfPending ? "Extracting & generating..." : "Upload & generate questions"}
          </Button>
        </form>
      </TabsContent>

      <TabsContent value="audio" className="flex flex-col gap-3">
        <p className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
          Transcription is mocked for this build: the file is stored, but a sample transcript is used to generate
          questions instead of running real speech-to-text.
        </p>
        <form action={audioAction} className="flex flex-col gap-3">
          <input type="hidden" name="courseId" value={courseId} />
          <input type="hidden" name="type" value="audio" />
          <div className="flex flex-col gap-2">
            <Label htmlFor="audio-title">Title</Label>
            <Input id="audio-title" name="title" placeholder="Lecture recording - Oct 3" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="audio-file">Audio file</Label>
            <Input id="audio-file" name="file" type="file" accept="audio/*" required />
          </div>
          {audioState.error && <p className="text-sm text-destructive">{audioState.error}</p>}
          <Button type="submit" disabled={audioPending} className="self-start">
            {audioPending ? "Processing (mock)..." : "Upload & generate questions"}
          </Button>
        </form>
      </TabsContent>
    </Tabs>
  );
}
