import { FlameIcon } from "lucide-react";
import { defineField, defineType } from "sanity";
import { apiVersion } from "../env";

export const expressionType = defineType({
  name: "expression",
  title: "Expression",
  type: "document",
  icon: FlameIcon,
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      description: "e.g., School of Destiny, ITYAC, 3 Nights of Mercy",
      validation: (rule) => rule.required().min(2).max(120),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "title",
        maxLength: 96,
      },
      description:
        "Used to identify special expressions (e.g., weekly-services).",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "order",
      title: "Display Order",
      type: "number",
      description: "Lower numbers appear first (e.g., 0, 1, 2).",
      initialValue: async (_params, context) => {
        const client = context.getClient({ apiVersion });
        const highest = await client.fetch<number | null>(
          `*[_type == "expression" && defined(order)] | order(order desc)[0].order`,
        );
        return (highest ?? 0) + 1;
      },
      validation: (Rule) =>
        Rule.required()
          .integer()
          .min(1)
          .custom(async (value, context) => {
            if (value == null) return true;

            const docId = context.document?._id;
            if (!docId) return true;

            const publishedId = docId.replace(/^drafts\./, "");
            const draftId = `drafts.${publishedId}`;

            const client = context.getClient({ apiVersion });
            const conflict = await client.fetch<{ name?: string } | null>(
              `*[_type == "expression" && order == $order && !(_id in [$publishedId, $draftId])][0]{ name }`,
              { order: value, publishedId, draftId },
            );

            if (conflict) {
              return `Display order ${value} is already used by "${conflict.name ?? "another track"}". Choose a different number.`;
            }

            return true;
          }),
    }),
    defineField({
      name: "tagline",
      title: "Tagline",
      type: "text",
      rows: 2,
      description: "Short one-line summary shown on the expression card.",
      validation: (rule) => rule.required().max(220),
    }),
    defineField({
      name: "schedule",
      title: "Schedule",
      type: "string",
      description: "Optional badge label (e.g., Weekly, Monthly, Yearly).",
      options: {
        list: [
          { title: "Weekly", value: "Weekly" },
          { title: "Monthly", value: "Monthly" },
          { title: "Yearly", value: "Yearly" },
        ],
      },
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 4,
      description: "Optional extra detail displayed below the tagline.",
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: "alt",
          title: "Alt Text",
          type: "string",
          description:
            "Describe the image for accessibility (defaults to the title if left empty).",
        }),
      ],
    }),
  ],
  orderings: [
    {
      title: "Display Order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      schedule: "schedule",
      order: "order",
      media: "image",
    },
    prepare({ title, schedule, order, media }) {
      const prefix = order ? String(order).padStart(2, "0") : "—";
      return {
        title: `${prefix}. ${title ?? "Untitled"}`,
        subtitle: schedule ?? "No schedule set",
        media,
      };
    },
  },
});
