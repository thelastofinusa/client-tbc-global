import { defineField, defineType } from "sanity";

export const projectCategorySchema = defineType({
  name: "projectCategory",
  title: "Project Categories",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Category Name",
      type: "string",
      description:
        "Name shown on filter pills and project badges (e.g., Infrastructure).",
      validation: (Rule) => Rule.required().min(2).max(50),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      description:
        "URL-friendly identifier for this category (e.g., infrastructure).",
      options: {
        source: "title",
        maxLength: 50,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      rows: 2,
      description:
        "Optional internal note describing what belongs in this category.",
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "slug.current" },
  },
});
