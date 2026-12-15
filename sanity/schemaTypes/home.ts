import { defineType, defineField, defineArrayMember } from 'sanity'
import { GlobeIcon } from '@sanity/icons'

export const home = defineType({
  name: 'home',
  title: 'Home Page',
  type: 'document',
  icon: GlobeIcon,
  fields: [
    defineField({
      name: 'eyebrow',
      title: 'Hero Eyebrow',
      type: 'string',
      initialValue: 'Kudenda, Kaduna · Everyone is welcome',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'headline',
      title: 'Hero Headline',
      type: 'string',
      initialValue: 'A Place to Belong. A People on fire',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'subheadline',
      title: 'Hero Subheadline',
      type: 'string',
      initialValue: 'More Than Just Church',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Hero Description',
      type: 'text',
      initialValue:
        'A family, a community, and a people committed to knowing Christ and making Him known.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'primaryButtonLabel',
      title: 'Primary Button Label',
      type: 'string',
      initialValue: 'Join the family',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'primaryButtonHref',
      title: 'Primary Button Link',
      type: 'string',
      initialValue: '/join',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'secondaryButtonLabel',
      title: 'Secondary Button Label',
      type: 'string',
      initialValue: 'See what we\'re building',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'secondaryButtonHref',
      title: 'Secondary Button Link',
      type: 'string',
      initialValue: '/projects',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'gatheringLine',
      title: 'Gathering Line',
      type: 'string',
      initialValue: 'Gathering every Saturday',
      validation: (rule) => rule.required(),
    }),
  ],
})
