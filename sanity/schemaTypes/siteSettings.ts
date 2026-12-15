import { defineType, defineField, defineArrayMember } from 'sanity'
import { SettingsIcon, GlobeIcon, BookIcon, CalendarIcon, PinIcon, UsersIcon, ImageIcon, LockIcon } from '@sanity/icons'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  icon: SettingsIcon,
  fields: [
    defineField({
      name: 'organizationName',
      title: 'Organization Name',
      type: 'string',
      initialValue: 'The Burning Church Global Ministries',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'shortName',
      title: 'Short Name (used in copy)',
      type: 'string',
      initialValue: 'The Burning Church Global',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'tagline',
      title: 'Tagline',
      type: 'string',
      initialValue: 'Aligned with Christ and reflecting Him everywhere.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'location',
      title: 'Location',
      type: 'string',
      initialValue: 'Kudenda, Kaduna, Nigeria',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'email',
      title: 'Contact Email',
      type: 'string',
      validation: (rule) => rule.email(),
    }),
    defineField({
      name: 'phone',
      title: 'Contact Phone',
      type: 'string',
    }),
    defineField({
      name: 'gatheringWeekday',
      title: 'Gathering Weekday',
      type: 'string',
      initialValue: 'saturday',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'gatheringStartTime',
      title: 'Gathering Start Time',
      type: 'string',
      initialValue: '14:00',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'gatheringEndTime',
      title: 'Gathering End Time',
      type: 'string',
      initialValue: '16:30',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'socialLinks',
      title: 'Social Links',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'platform', type: 'string', title: 'Platform' }),
            defineField({ name: 'url', type: 'url', title: 'URL' }),
          ],
        }),
      ],
    }),
  ],
})
