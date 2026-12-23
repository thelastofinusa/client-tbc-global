import { Handshake } from "lucide-react";
import { defineArrayMember, defineField, defineType } from "sanity";

export const partnershipTrackSchema = defineType({
  name: "partnershipTrack",
  title: "Partnership Track",
  type: "document",
  icon: Handshake,
  fields: [
    defineField({
      name: "name",
      title: "Track Name",
      type: "string",
      description: "Display title for the partnership track.",
      validation: (Rule) => Rule.required().min(3).max(80),
      placeholder: "e.g., Monthly Partner",
    }),
    defineField({
      name: "id",
      title: "Track ID / Slug",
      type: "slug",
      description: "Unique identifier used to select and reference this track in the frontend.",
      options: {
        source: "name",
        maxLength: 64,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "tagline",
      title: "Tagline",
      type: "string",
      description: "Short supporting line shown under the track name.",
      validation: (Rule) => Rule.required().max(100),
      placeholder: "e.g., Steady, ongoing commitment",
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 3,
      description: "Explains what this partnership track supports.",
      validation: (Rule) => Rule.required().max(300),
    }),
    defineField({
      name: "perks",
      title: "Perks / Highlights",
      type: "array",
      description: "Bullet points displayed when this track is selected.",
      of: [
        defineArrayMember({
          type: "string",
          validation: (Rule) => Rule.required().max(120),
        }),
      ],
      validation: (Rule) => Rule.required().min(1).max(6),
    }),
    defineField({
      name: "order",
      title: "Display Order",
      type: "number",
      description: "Lower numbers appear first on the Partner page (e.g., 1, 2, 3).",
      initialValue: async (_params, context) => {
        const client = context.getClient({ apiVersion: "2024-01-01" });
        const highest = await client.fetch<number | null>(
          `*[_type == "partnershipTrack" && defined(order)] | order(order desc)[0].order`,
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

            const client = context.getClient({ apiVersion: "2024-01-01" });
            const conflict = await client.fetch<{ name?: string } | null>(
              `*[_type == "partnershipTrack" && order == $order && !(_id in [$publishedId, $draftId])][0]{ name }`,
              { order: value, publishedId, draftId },
            );

            if (conflict) {
              return `Display order ${value} is already used by "${conflict.name ?? "another track"}". Choose a different number.`;
            }

            return true;
          }),
    }),
  ],
  orderings: [
    {
      title: "Display Order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
    {
      title: "Name (A–Z)",
      name: "nameAsc",
      by: [{ field: "name", direction: "asc" }],
    },
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "tagline",
      order: "order",
    },
    prepare({ title, subtitle, order }) {
      return {
        title: order ? `${String(order).padStart(2, "0")} · ${title}` : title,
        subtitle,
      };
    },
  },
});
