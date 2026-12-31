import * as z from "zod";

export const NOTE_KINDS = ["general", "follow_up"] as const;

export const noteKindSchema = z.enum(NOTE_KINDS);

export const memberNoteContentSchema = z.object({
  kind: noteKindSchema,
  body: z
    .string()
    .trim()
    .min(1, "Write a note before saving.")
    .max(2000, "Notes must be at most 2,000 characters."),
});

export const memberNoteSchema = memberNoteContentSchema.extend({
  memberId: z.string().trim().min(1, "Member is required."),
  sessionId: z.string().uuid("Session is invalid.").nullable().optional(),
});

export type NoteKind = z.infer<typeof noteKindSchema>;
export type MemberNoteContentInput = z.infer<typeof memberNoteContentSchema>;
export type MemberNoteInput = z.infer<typeof memberNoteSchema>;
