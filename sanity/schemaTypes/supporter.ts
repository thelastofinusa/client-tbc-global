import { defineType, defineField } from 'sanity'
import { ShieldIcon } from '@sanity/icons'

export const supporter = defineType({
  name: 'supporter',
  title: 'Supporter',
  type: 'document',
  icon: ShieldIcon,
  fields: [
    defineField({
      name: 'fullName',
      title: 'Full Name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: 'phone',
      title: 'Phone',
      type: 'string',
    }),
    defineField({
      name: 'role',
      title: 'Role',
      type: 'string',
      options: {
        list: [
          { title: 'Partner', value: 'partner' },
          { title: 'Sponsor', value: 'sponsor' },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          { title: 'Pending', value: 'pending' },
          { title: 'Confirmed', value: 'confirmed' },
          { title: 'Declined', value: 'declined' },
        ],
      },
      initialValue: 'pending',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'amount',
      title: 'Amount Pledged',
      type: 'string',
    }),
    defineField({
      name: 'bankReference',
      title: 'Bank Transfer Reference',
      type: 'string',
    }),
    defineField({
      name: 'confirmedAt',
      title: 'Confirmed At',
      type: 'datetime',
    }),
    defineField({
      name: 'confirmedBy',
      title: 'Confirmed By',
      type: 'string',
    }),
    defineField({
      name: 'notes',
      title: 'Admin Notes',
      type: 'text',
    }),
  ],
  preview: {
    select: { title: 'fullName', role: 'role', status: 'status' },
    prepare({ title, role, status }) {
      return {
        title,
        subtitle: `${role} · ${status}`,
      }
    },
  },
})
