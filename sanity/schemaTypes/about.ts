import { defineType, defineField, defineArrayMember } from 'sanity'
import { BookIcon } from '@sanity/icons'

export const about = defineType({
  name: 'about',
  title: 'About Page',
  type: 'document',
  icon: BookIcon,
  fields: [
    defineField({
      name: 'introEyebrow',
      title: 'Intro Eyebrow',
      type: 'string',
      initialValue: 'More Than A Gathering. A Generation Becoming.',
    }),
    defineField({
      name: 'introHeadline',
      title: 'Intro Headline',
      type: 'string',
      initialValue:
        'We are The Burning Church Global, a Christ centred family raising a generation rooted in the Word, formed in Christ, and set ablaze to reflect Him everywhere.',
    }),
    defineField({
      name: 'missionEyebrow',
      title: 'Mission Eyebrow',
      type: 'string',
      initialValue: 'Our Mission',
    }),
    defineField({
      name: 'missionTitle',
      title: 'Mission Title',
      type: 'string',
      initialValue: 'Raising People. Revealing Christ.',
    }),
    defineField({
      name: 'missionBody',
      title: 'Mission Body',
      type: 'text',
      initialValue:
        'We are committed to raising people through the teaching of the undiluted Word of God, intentional discipleship and spiritual formation, equipping them to live out the life of Christ and fulfil His purpose.',
    }),
    defineField({
      name: 'visionEyebrow',
      title: 'Vision Eyebrow',
      type: 'string',
      initialValue: 'Our Vision',
    }),
    defineField({
      name: 'visionTitle',
      title: 'Vision Title',
      type: 'string',
      initialValue: 'A Generation Aligned With Christ and Reflecting Him Everywhere.',
    }),
    defineField({
      name: 'visionBody',
      title: 'Vision Body',
      type: 'text',
      initialValue:
        'We envision a generation deeply rooted in Christ, shaped by His Word, aligned with His nature and reflecting His life in every sphere of influence. A people whose lives, character and expressions make Christ known everywhere.',
    }),
    defineField({
      name: 'doorsOpenEyebrow',
      title: 'Doors Open Eyebrow',
      type: 'string',
      initialValue: 'A Church With Its Doors Open',
    }),
    defineField({
      name: 'doorsOpenTitle',
      title: 'Doors Open Title',
      type: 'string',
      initialValue: 'There Is A Place For You Here.',
    }),
    defineField({
      name: 'doorsOpenBody',
      title: 'Doors Open Body',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'text', type: 'text', title: 'Paragraph' }),
          ],
        }),
      ],
      initialValue: [
        { text: 'We believe there is more to following Jesus than simply attending a gathering. It is about knowing Him, growing in Him, and becoming all He has called us to be.' },
        { text: 'At The Burning Church Global, you will find a people growing together in faith, learning the truth of God\'s Word, sharing life, and helping one another become more like Christ.' },
        { text: 'Whether you are finding your way back to God, discovering your faith for the first time, or longing for a deeper walk with Jesus, there is room to grow here.' },
        { text: 'You belong. You are loved. And there is so much more to discover in Christ.' },
      ],
    }),
    defineField({
      name: 'convictionsEyebrow',
      title: 'Convictions Eyebrow',
      type: 'string',
      initialValue: 'What Guides Us',
    }),
    defineField({
      name: 'convictionsTitle',
      title: 'Convictions Title',
      type: 'string',
      initialValue: 'The convictions that shape who we are.',
    }),
    defineField({
      name: 'convictions',
      title: 'Convictions',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'title', type: 'string', title: 'Conviction Title' }),
            defineField({ name: 'body', type: 'text', title: 'Conviction Body' }),
          ],
        }),
      ],
      initialValue: [
        {
          title: 'Christ At The Centre',
          body: 'Jesus is our message, our model and our pursuit. Everything we believe, teach and do flows from our love for Him.',
        },
        {
          title: 'The Word Above All',
          body: 'We are committed to the undiluted Word of God. It is our foundation, our guide and the truth by which we live.',
        },
        {
          title: 'Growth Is Our Culture',
          body: 'We believe every believer is called to grow. Through discipleship, fellowship and intentional spiritual formation, we help people become all God has called us to be.',
        },
        {
          title: 'A Life That Reflects Christ',
          body: 'Our faith must find expression in our everyday lives. We are called to carry the nature, love and character of Jesus into our homes, communities and everywhere we find ourselves.',
        },
      ],
    }),
    defineField({
      name: 'journeyEyebrow',
      title: 'Journey Eyebrow',
      type: 'string',
      initialValue: 'What This Looks Like',
    }),
    defineField({
      name: 'journeyTitle',
      title: 'Journey Title',
      type: 'string',
      initialValue: 'Encounter. Establish. Express.',
    }),
    defineField({
      name: 'journeyBody',
      title: 'Journey Body',
      type: 'text',
      initialValue:
        'The journey of becoming more like Christ is reflected in how we gather, how we grow and how we live.',
    }),
    defineField({
      name: 'journeySteps',
      title: 'Journey Steps',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'title', type: 'string', title: 'Step Title' }),
            defineField({ name: 'body', type: 'text', title: 'Step Body' }),
          ],
        }),
      ],
      initialValue: [
        {
          title: 'Encounter',
          body: 'We gather to worship, encounter God\'s presence, receive His Word and grow together as a family of believers.',
        },
        {
          title: 'Establish',
          body: 'We are committed to building lives through sound biblical teaching, intentional discipleship and spiritual growth, establishing people firmly in Christ.',
        },
        {
          title: 'Express',
          body: 'We take the life of Christ beyond our gatherings. Through our everyday lives, service, love and expressions of faith, we make Him known everywhere.',
        },
      ],
    }),
  ],
})
