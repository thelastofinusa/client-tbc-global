import { defineArrayMember, defineField, defineType } from "sanity";

export const serviceEventDetailsSchema = defineType({
  name: "serviceEventDetails",
  title: "Event Details",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Event Title",
      type: "string",
      description: "Internal label in Studio, e.g. 3 Nights of Mercy (Jan 2027).",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      description: "Page path, e.g. 3-nights-of-mercy becomes /services/3-nights-of-mercy.",
      options: { maxLength: 96, source: "title" },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "status",
      title: "Event Status",
      type: "string",
      description: "Manual override (e.g. postponed); otherwise derived from duration.",
      options: {
        list: [
          { title: "Scheduled", value: "scheduled" },
          { title: "Happening now", value: "happening-now" },
          { title: "Concluded", value: "concluded" },
          { title: "Postponed", value: "postponed" },
        ],
        layout: "radio",
      },
      initialValue: "scheduled",
    }),
    defineField({
      name: "duration",
      title: "Duration",
      type: "object",
      fields: [
        defineField({
          name: "startsAt",
          title: "Starts at",
          type: "datetime",
          options: { timeStep: 15 },
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "endsAt",
          title: "Ends at",
          type: "datetime",
          options: { timeStep: 15 },
          validation: (Rule) =>
            Rule.custom((value, context) => {
              const parent = context.parent as { startsAt?: string } | undefined;
              if (!value || !parent?.startsAt) return true;
              return new Date(value) >= new Date(parent.startsAt)
                ? true
                : "End time must be after start time";
            }),
        }),
      ],
    }),
    defineField({
      name: "location",
      title: "Location",
      type: "object",
      fields: [
        defineField({
          name: "name",
          title: "Location Name",
          type: "string",
          initialValue: "Kudenda, Kaduna",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "mapProvider",
          title: "Map Provider",
          type: "string",
          options: {
            list: [
              { title: "None", value: "none" },
              { title: "Google Maps", value: "google-maps" },
              { title: "Apple Maps", value: "apple-maps" },
              { title: "OpenStreetMap", value: "openstreetmap" },
              { title: "Waze", value: "waze" },
            ],
          },
          initialValue: "none",
        }),
        defineField({
          name: "mapUrl",
          title: "Map Link",
          type: "url",
          hidden: ({ parent }) => !parent?.mapProvider || parent?.mapProvider === "none",
          validation: (Rule) => Rule.uri({ scheme: ["https", "http"] }),
        }),
      ],
    }),
    defineField({
      name: "aboutEvent",
      title: "What the Event Is About",
      type: "array",
      of: [
        defineArrayMember({
          type: "block",
          styles: [{ title: "Normal", value: "normal" }],
          lists: [],
        }),
      ],
    }),
    defineField({
      name: "whatToExpect",
      title: "What to Expect",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "title",
              title: "Title",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({ name: "summary", title: "Summary", type: "text", rows: 2 }),
          ],
          preview: { select: { title: "title", subtitle: "summary" } },
        }),
      ],
    }),
    defineField({
      name: "registration",
      title: "Registration Method",
      type: "object",
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({
          name: "enabled",
          title: "Enable Registration",
          type: "boolean",
          initialValue: false,
        }),
        defineField({
          name: "mode",
          title: "Registration Mode",
          type: "string",
          hidden: ({ parent }) => !parent?.enabled,
          options: {
            list: [
              { title: "On-site Form Builder", value: "form-builder" },
              { title: "External Link", value: "external-url" },
            ],
            layout: "radio",
          },
          initialValue: "form-builder",
        }),
        defineField({
          name: "externalUrl",
          title: "External Registration URL",
          type: "url",
          hidden: ({ parent }) => !parent?.enabled || parent?.mode !== "external-url",
          validation: (Rule) => Rule.uri({ scheme: ["https", "http"] }),
        }),
        defineField({
          name: "submitLabel",
          title: "Submit Button Label",
          type: "string",
          initialValue: "Complete Registration",
          hidden: ({ parent }) => !parent?.enabled || parent?.mode !== "form-builder",
        }),
        defineField({
          name: "formFields",
          title: "Form Fields",
          hidden: ({ parent }) => !parent?.enabled || parent?.mode !== "form-builder",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "registrationField",
              title: "Form Field",
              fields: [
                defineField({
                  name: "label",
                  title: "Label",
                  type: "string",
                  validation: (Rule) => Rule.required(),
                }),
                defineField({
                  name: "name",
                  title: "Field Key",
                  type: "slug",
                  options: { source: (_, ctx) => (ctx.parent as { label?: string })?.label || "" },
                  validation: (Rule) => Rule.required(),
                }),
                defineField({
                  name: "fieldType",
                  title: "Field Type",
                  type: "string",
                  options: {
                    list: [
                      { title: "Short Text", value: "text" },
                      { title: "Email", value: "email" },
                      { title: "Phone", value: "tel" },
                      { title: "Number", value: "number" },
                      { title: "Textarea", value: "textarea" },
                      { title: "Select Dropdown", value: "select" },
                      { title: "Checkbox", value: "checkbox" },
                    ],
                  },
                  initialValue: "text",
                  validation: (Rule) => Rule.required(),
                }),
                defineField({ name: "placeholder", title: "Placeholder", type: "string" }),
                defineField({ name: "helpText", title: "Help Text", type: "string" }),
                defineField({
                  name: "options",
                  title: "Choices (for Select)",
                  type: "array",
                  of: [{ type: "string" }],
                  options: { layout: "tags" },
                  hidden: ({ parent }) => parent?.fieldType !== "select",
                }),
                defineField({
                  name: "required",
                  title: "Required",
                  type: "boolean",
                  initialValue: true,
                }),
              ],
              preview: {
                select: { title: "label", fieldType: "fieldType", required: "required" },
                prepare: ({ title, fieldType, required }) => ({
                  title: title || "Untitled field",
                  subtitle: [fieldType, required ? "Required" : "Optional"].join(" · "),
                }),
              },
            }),
          ],
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: "title",
      slug: "slug.current",
      status: "status",
      startsAt: "duration.startsAt",
    },
    prepare: ({ title, slug, status, startsAt }) => ({
      title: title || "Untitled Event",
      subtitle: [slug ? `/services/${slug}` : null, status, startsAt].filter(Boolean).join(" · "),
    }),
  },
});
