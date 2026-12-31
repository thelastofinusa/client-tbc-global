"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format, parseISO } from "date-fns";
import { PlusIcon } from "lucide-react";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import type * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/components/shadcn/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "~/components/shadcn/field";
import {
  InputGroup,
  InputGroupTextarea,
} from "~/components/shadcn/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/shadcn/select";
import { toast } from "~/components/shadcn/toast";
import { addMemberNote } from "~/lib/dashboard/actions";
import type { Member, MemberNote, MemberNoteKind } from "~/lib/dashboard/types";
import {
  memberNoteContentSchema,
  NOTE_KINDS,
} from "~/lib/validators/member-note";
import { Button } from "../shadcn/button";

type NoteFormValues = z.infer<typeof memberNoteContentSchema>;

const KIND_LABELS: Record<MemberNoteKind, string> = {
  general: "General",
  follow_up: "Follow up",
};

const KIND_ITEMS = NOTE_KINDS.map((value) => ({
  value,
  label: KIND_LABELS[value],
}));

function formatNoteDate(value: string) {
  const date = parseISO(value);
  if (Number.isNaN(date.getTime())) return value;
  return format(date, "d MMM yyyy, h:mm a");
}

export function MemberNotesDialog({
  member,
  notes,
  onClose,
  onNoteAdded,
}: {
  member: Member | null;
  notes: MemberNote[];
  onClose: () => void;
  onNoteAdded: (note: MemberNote) => void;
}) {
  const form = useForm<NoteFormValues>({
    resolver: zodResolver(memberNoteContentSchema),
    defaultValues: { kind: "general", body: "" },
  });

  const memberId = member?.id;
  React.useEffect(() => {
    if (!memberId) {
      form.reset({ kind: "general", body: "" });
    }
  }, [memberId, form]);

  const isSubmitting = form.formState.isSubmitting;

  async function onSubmit(values: NoteFormValues) {
    if (!member) return;
    try {
      const result = await addMemberNote({
        memberId: member.id,
        kind: values.kind,
        body: values.body,
      });
      if (!result.ok) throw new Error(result.error);

      onNoteAdded(result.note);
      form.reset({ kind: "general", body: "" });
      toast.add({
        type: "success",
        title: "Note added",
        description: `Private note saved for ${member.firstName} ${member.lastName}.`,
      });
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not add note",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    }
  }

  return (
    <Dialog
      open={Boolean(member)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-lg">
        {member ? (
          <>
            <DialogHeader>
              <DialogTitle className="font-serif text-xl font-bold tracking-[-0.02em]">
                Notes for {member.firstName} {member.lastName}
              </DialogTitle>
              <DialogDescription>
                Private staff notes. Only admins and super admins can see these
                — members never see them.
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-5">
              <section aria-label="Existing notes" className="space-y-2">
                <h3 className="text-muted-foreground font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
                  Saved notes · {notes.length}
                </h3>
                {notes.length === 0 ? (
                  <p className="text-muted-foreground rounded-lg border border-dashed p-3 text-xs">
                    No notes yet for this member.
                  </p>
                ) : (
                  <ul className="divide-border/70 bg-background max-h-60 divide-y overflow-y-auto rounded-lg border">
                    {notes.map((note) => (
                      <li key={note.id} className="space-y-1.5 px-3 py-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={
                              note.kind === "follow_up"
                                ? "bg-primary/10 text-primary inline-flex rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase"
                                : "bg-muted text-muted-foreground inline-flex rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase"
                            }
                          >
                            {KIND_LABELS[note.kind]}
                          </span>
                          <span className="text-muted-foreground font-mono text-[10px]">
                            {formatNoteDate(note.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">
                          {note.body}
                        </p>
                        <p className="text-muted-foreground text-[11px]">
                          By {note.authorName}
                          {note.authorEmail ? ` · ${note.authorEmail}` : ""}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <form
                onSubmit={form.handleSubmit(onSubmit)}
                noValidate
                className="border-border/70 space-y-3 border-t pt-4"
              >
                <h3 className="font-serif text-base font-bold">
                  Add a private note
                </h3>
                <FieldGroup className="gap-3">
                  <Field
                    data-invalid={Boolean(form.formState.errors.kind)}
                    className="max-w-48"
                  >
                    <FieldLabel htmlFor="member-note-kind">Kind</FieldLabel>
                    <Controller
                      name="kind"
                      control={form.control}
                      render={({ field }) => (
                        <Select
                          items={KIND_ITEMS}
                          value={field.value}
                          onValueChange={(value) => {
                            if (value) field.onChange(value);
                          }}
                          disabled={isSubmitting}
                        >
                          <SelectTrigger
                            id="member-note-kind"
                            aria-invalid={Boolean(form.formState.errors.kind)}
                            className="w-full"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {KIND_ITEMS.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <FieldError errors={[form.formState.errors.kind]} />
                  </Field>

                  <Field data-invalid={Boolean(form.formState.errors.body)}>
                    <FieldLabel htmlFor="member-note-body">Note</FieldLabel>
                    <InputGroup className="bg-background h-auto">
                      <InputGroupTextarea
                        id="member-note-body"
                        rows={3}
                        maxLength={2000}
                        placeholder="What should the team know or follow up on?"
                        aria-invalid={Boolean(form.formState.errors.body)}
                        disabled={isSubmitting}
                        {...form.register("body")}
                      />
                    </InputGroup>
                    <FieldError errors={[form.formState.errors.body]} />
                  </Field>

                  <Button
                    type="submit"
                    isLoading={isSubmitting}
                    loadingTxt="Saving.."
                    disabled={isSubmitting}
                    className="w-full"
                  >
                    <PlusIcon className="size-4" aria-hidden="true" />
                    Add note
                  </Button>
                </FieldGroup>
              </form>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
