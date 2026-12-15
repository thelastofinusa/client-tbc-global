import { defineType, defineField } from 'sanity'
import { CalendarIcon } from '@sanity/icons'

export const service = defineType({
  name: 'service',
  title: 'Service',
  type: 'document',
  icon: CalendarIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      initialValue: 'Saturday Service',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'weekday',
      title: 'Weekday',
      type: 'string',
      initialValue: 'saturday',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'startTime',
      title: 'Start Time',
      type: 'string',
      initialValue: '14:00',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'endTime',
      title: 'End Time',
      type: 'string',
      initialValue: '16:30',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      initialValue:
        'Weekly gathering for worship, the Word and fellowship as a family of believers.',
    }),
    defineField({
      name: 'isActive',
      title: 'Is Active',
      type: 'boolean',
      initialValue: true,
    }),
  ],
})
