import { defineType, defineField, defineArrayMember } from 'sanity'
import { UserGroupIcon } from '@sanity/icons'

export const expression = defineType({
  name: 'expression',
  title: 'Expression',
  type: 'document',
  icon: UserGroupIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'published',
      title: 'Published',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alt Text',
        }),
      ],
    }),
  ],
  preview: {
    select: { title: 'title', media: 'image', published: 'published' },
    prepare({ title, media, published }) {
      return {
        title,
        subtitle: published ? 'Published' : 'Draft',
        media,
      }
    },
  },
})
