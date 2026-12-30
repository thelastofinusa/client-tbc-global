"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon, UserPlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import type * as z from "zod";
import { Frame, FramePanel } from "~/components/reui/frame";
import { Button } from "~/components/shadcn/button";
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
  InputGroupAddon,
  InputGroupInput,
} from "~/components/shadcn/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/shadcn/select";
import { toast } from "~/components/shadcn/toast";
import {
  type AttendanceSessionOption,
  addVisitor,
  convertVisitorToMember,
  setVisitorStatus,
  type VisitorRow,
} from "~/lib/dashboard/attendance";
import {
  VISITOR_STATUSES,
  type VisitorStatus,
  visitorSchema,
} from "~/lib/validators/visitor";

type VisitorFormValues = z.infer<typeof visitorSchema>;

const STATUS_LABELS: Record<VisitorStatus, string> = {
  new: "New",
  contacted: "Contacted",
  joined: "Joined",
  not_interested: "Not interested",
};

const STATUS_STYLES: Record<VisitorStatus, string> = {
  new: "border-border bg-muted/40 text-muted-foreground",
  contacted: "border-amber-500/30 bg-amber-500/10 text-amber-700",
  joined: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700",
  not_interested: "border-destructive/30 bg-destructive/10 text-destructive",
};

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

type VisitorsManagerProps = {
  visitors: VisitorRow[];
  sessions: AttendanceSessionOption[];
};

export function VisitorsManager({ visitors, sessions }: VisitorsManagerProps) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const [statusPendingId, setStatusPendingId] = React.useState<string | null>(
    null,
  );

  const form = useForm<VisitorFormValues>({
    resolver: zodResolver(visitorSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      note: "",
      sessionId: "",
    },
  });

  const isSubmitting = form.formState.isSubmitting;

  async function onSubmit(values: VisitorFormValues) {
    try {
      await addVisitor({
        sessionId: values.sessionId,
        fullName: values.fullName,
        phone: values.phone || undefined,
        email: values.email || undefined,
        note: values.note || undefined,
      });
      toast.add({
        type: "success",
        title: "Visitor added",
        description: `${values.fullName} has been checked in.`,
      });
      form.reset();
      setDialogOpen(false);
      router.refresh();
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not add visitor",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    }
  }

  async function handleConvert(visitor: VisitorRow) {
    setPendingId(visitor.id);
    try {
      await convertVisitorToMember(visitor.id);
      toast.add({
        type: "success",
        title: "Visitor converted",
        description: `${visitor.fullName} now has a pending member record.`,
      });
      router.refresh();
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not convert visitor",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setPendingId(null);
    }
  }

  async function handleStatusChange(
    visitor: VisitorRow,
    status: string | null,
  ) {
    if (!status) return;
    const nextStatus = status as VisitorStatus;
    setStatusPendingId(visitor.id);
    try {
      await setVisitorStatus(visitor.id, nextStatus);
      toast.add({
        type: "success",
        title: "Status updated",
        description: `${visitor.fullName} is now ${STATUS_LABELS[nextStatus]}.`,
      });
      router.refresh();
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not update status",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setStatusPendingId(null);
    }
  }

  return (
    <React.Fragment>
      <div className="mb-4 flex justify-end">
        <Button
          type="button"
          variant="default"
          onClick={() => setDialogOpen(true)}
        >
          <PlusIcon className="size-4" />
          <span>Add Visitor</span>
        </Button>
      </div>

      {visitors.length === 0 ? (
        <Frame className="rounded-2xl">
          <FramePanel className="rounded-xl p-8 text-center">
            <p className="text-muted-foreground text-sm">
              No visitors yet. Add your first visitor to get started.
            </p>
          </FramePanel>
        </Frame>
      ) : (
        <Frame className="rounded-2xl">
          <FramePanel className="rounded-xl p-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-border/70 text-muted-foreground border-b text-xs font-medium tracking-[0.14em] uppercase">
                    <th className="pr-4 pb-3">Name</th>
                    <th className="pr-4 pb-3">Contact</th>
                    <th className="pr-4 pb-3">Status</th>
                    <th className="pr-4 pb-3">First session</th>
                    <th className="pr-4 pb-3">Added by</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visitors.map((visitor) => {
                    const status = visitor.status as VisitorStatus;
                    const isConverted = Boolean(visitor.convertedMemberId);
                    return (
                      <tr
                        key={visitor.id}
                        className="border-border/70 hover:bg-muted/40 border-b last:border-b-0"
                      >
                        <td className="py-3 pr-4 align-top">
                          <span className="font-medium">
                            {visitor.fullName}
                          </span>
                          {visitor.note && (
                            <p className="text-muted-foreground mt-1 max-w-56 truncate text-xs">
                              {visitor.note}
                            </p>
                          )}
                          <p className="text-muted-foreground mt-1 font-mono text-[10px]">
                            Added {formatDate(visitor.createdAt)}
                          </p>
                        </td>
                        <td className="py-3 pr-4 align-top">
                          <p className="font-mono text-xs">
                            {visitor.phone || "—"}
                          </p>
                          <p className="text-muted-foreground font-mono text-xs">
                            {visitor.email || "—"}
                          </p>
                        </td>
                        <td className="py-3 pr-4 align-top">
                          <div className="flex flex-col gap-2">
                            <span
                              className={`inline-flex w-fit items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                                STATUS_STYLES[status] ?? STATUS_STYLES.new
                              }`}
                            >
                              {STATUS_LABELS[status] ?? visitor.status}
                            </span>
                            <Select
                              items={VISITOR_STATUSES.map((value) => ({
                                value,
                                label: STATUS_LABELS[value],
                              }))}
                              value={visitor.status}
                              onValueChange={(value) =>
                                handleStatusChange(visitor, value)
                              }
                              disabled={
                                statusPendingId === visitor.id || isConverted
                              }
                            >
                              <SelectTrigger
                                aria-label={`Change status for ${visitor.fullName}`}
                                className="h-8 w-36 text-xs"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {VISITOR_STATUSES.map((value) => (
                                  <SelectItem key={value} value={value}>
                                    {STATUS_LABELS[value]}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </td>
                        <td className="text-muted-foreground py-3 pr-4 align-top text-xs">
                          <p className="text-foreground font-medium">
                            {visitor.firstSessionTitle || "—"}
                          </p>
                          <p className="font-mono">
                            {formatDate(visitor.firstSessionDate)}
                          </p>
                        </td>
                        <td className="text-muted-foreground py-3 pr-4 align-top text-xs">
                          {visitor.addedByName || "—"}
                        </td>
                        <td className="py-3 text-right align-top">
                          {isConverted ? (
                            <span className="text-muted-foreground font-mono text-[10px] uppercase">
                              Member created
                            </span>
                          ) : (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={pendingId === visitor.id}
                              onClick={() => handleConvert(visitor)}
                            >
                              <UserPlusIcon className="size-3.5" />
                              <span>
                                {pendingId === visitor.id
                                  ? "Converting..."
                                  : "Convert to member"}
                              </span>
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </FramePanel>
        </Frame>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Visitor</DialogTitle>
            <DialogDescription>
              Record a first-timer or guest and check them into a session.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="mt-2 flex flex-col gap-4"
            noValidate
          >
            <FieldGroup className="gap-4">
              <Field data-invalid={Boolean(form.formState.errors.fullName)}>
                <FieldLabel htmlFor="visitor-full-name">Full Name</FieldLabel>
                <InputGroup className="bg-background">
                  <InputGroupAddon>
                    <span className="text-muted-foreground text-xs">Name</span>
                  </InputGroupAddon>
                  <InputGroupInput
                    id="visitor-full-name"
                    placeholder="Full Name"
                    autoComplete="name"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(form.formState.errors.fullName)}
                    {...form.register("fullName")}
                  />
                </InputGroup>
                <FieldError errors={[form.formState.errors.fullName]} />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={Boolean(form.formState.errors.phone)}>
                  <FieldLabel htmlFor="visitor-phone">Phone</FieldLabel>
                  <InputGroup className="bg-background">
                    <InputGroupAddon>
                      <span className="text-muted-foreground text-xs">Tel</span>
                    </InputGroupAddon>
                    <InputGroupInput
                      id="visitor-phone"
                      type="tel"
                      placeholder="+234 ..."
                      autoComplete="tel"
                      disabled={isSubmitting}
                      aria-invalid={Boolean(form.formState.errors.phone)}
                      {...form.register("phone")}
                    />
                  </InputGroup>
                  <FieldError errors={[form.formState.errors.phone]} />
                </Field>

                <Field data-invalid={Boolean(form.formState.errors.email)}>
                  <FieldLabel htmlFor="visitor-email">Email</FieldLabel>
                  <InputGroup className="bg-background">
                    <InputGroupAddon>
                      <span className="text-muted-foreground text-xs">@</span>
                    </InputGroupAddon>
                    <InputGroupInput
                      id="visitor-email"
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      disabled={isSubmitting}
                      aria-invalid={Boolean(form.formState.errors.email)}
                      {...form.register("email")}
                    />
                  </InputGroup>
                  <FieldError errors={[form.formState.errors.email]} />
                </Field>
              </div>

              <Field data-invalid={Boolean(form.formState.errors.sessionId)}>
                <FieldLabel htmlFor="visitor-session">Session</FieldLabel>
                <Controller
                  control={form.control}
                  name="sessionId"
                  render={({ field }) => (
                    <Select
                      items={sessions.map((session) => ({
                        value: session.id,
                        label: `${session.title} · ${formatDate(session.date)}`,
                      }))}
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isSubmitting || sessions.length === 0}
                    >
                      <SelectTrigger
                        id="visitor-session"
                        aria-invalid={Boolean(form.formState.errors.sessionId)}
                      >
                        <SelectValue placeholder="Select a session" />
                      </SelectTrigger>
                      <SelectContent>
                        {sessions.map((session) => (
                          <SelectItem key={session.id} value={session.id}>
                            {session.title} · {formatDate(session.date)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {sessions.length === 0 && (
                  <p className="text-muted-foreground text-xs">
                    No attendance sessions exist yet. Open a check-in session
                    first.
                  </p>
                )}
                <FieldError errors={[form.formState.errors.sessionId]} />
              </Field>

              <Field data-invalid={Boolean(form.formState.errors.note)}>
                <FieldLabel htmlFor="visitor-note">Note</FieldLabel>
                <InputGroup className="bg-background">
                  <InputGroupAddon>
                    <span className="text-muted-foreground text-xs">Note</span>
                  </InputGroupAddon>
                  <InputGroupInput
                    id="visitor-note"
                    placeholder="How did they hear about us?"
                    disabled={isSubmitting}
                    {...form.register("note")}
                  />
                </InputGroup>
                <FieldError errors={[form.formState.errors.note]} />
              </Field>
            </FieldGroup>

            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting || sessions.length === 0}
              isLoading={isSubmitting}
              loadingTxt="Adding..."
            >
              Add Visitor
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </React.Fragment>
  );
}
