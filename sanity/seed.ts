import { serverClient } from './lib/client'

const SITE = 'siteSettings'
const HOME = 'home'
const ABOUT = 'about'
const SERVICE = 'service'
const EXPRESSION = 'expression'
const PROJECT = 'project'

async function main() {
  // --- siteSettings (singleton) ---
  const settingsId = await serverClient.createIfNotExists(
    { _id: 'siteSettings', _type: SITE },
    {
      organizationName: 'The Burning Church Global Ministries',
      shortName: 'The Burning Church Global',
      tagline: 'Aligned with Christ and reflecting Him everywhere.',
      location: 'Kudenda, Kaduna, Nigeria',
      email: '',
      phone: '',
      gatheringWeekday: 'saturday',
      gatheringStartTime: '14:00',
      gatheringEndTime: '16:30',
      socialLinks: [],
    },
  )
  console.log('siteSettings:', settingsId)

  // --- home ---
  await serverClient.createIfNotExists({ _id: 'home', _type: HOME }, {
    eyebrow: 'Kudenda, Kaduna · Everyone is welcome',
    headline: 'A Place to Belong. A People on fire',
    subheadline: 'More Than Just Church',
    description:
      'A family, a community, and a people committed to knowing Christ and making Him known.',
    primaryButtonLabel: 'Join the family',
    primaryButtonHref: '/join',
    secondaryButtonLabel: "See what we're building",
    secondaryButtonHref: '/projects',
    gatheringLine: 'Gathering every Saturday',
  })

  // --- about ---
  await serverClient.createIfNotExists({ _id: 'about', _type: ABOUT }, {
    introEyebrow: 'More Than A Gathering. A Generation Becoming.',
    introHeadline:
      'We are The Burning Church Global, a Christ centred family raising a generation rooted in the Word, formed in Christ, and set ablaze to reflect Him everywhere.',
    missionEyebrow: 'Our Mission',
    missionTitle: 'Raising People. Revealing Christ.',
    missionBody:
      'We are committed to raising people through the teaching of the undiluted Word of God, intentional discipleship and spiritual formation, equipping them to live out the life of Christ and fulfil His purpose.',
    visionEyebrow: 'Our Vision',
    visionTitle:
      'A Generation Aligned With Christ and Reflecting Him Everywhere.',
    visionBody:
      'We envision a generation deeply rooted in Christ, shaped by His Word, aligned with His nature and reflecting His life in every sphere of influence. A people whose lives, character and expressions make Christ known everywhere.',
    doorsOpenEyebrow: 'A Church With Its Doors Open',
    doorsOpenTitle: 'There Is A Place For You Here.',
    doorsOpenBody: [
      { _key: 'doors-1', text: 'We believe there is more to following Jesus than simply attending a gathering. It is about knowing Him, growing in Him, and becoming all He has called us to be.' },
      { _key: 'doors-2', text: 'At The Burning Church Global, you will find a people growing together in faith, learning the truth of God\'s Word, sharing life, and helping one another become more like Christ.' },
      { _key: 'doors-3', text: 'Whether you are finding your way back to God, discovering your faith for the first time, or longing for a deeper walk with Jesus, there is room to grow here.' },
      { _key: 'doors-4', text: 'You belong. You are loved. And there is so much more to discover in Christ.' },
    ],
    convictionsEyebrow: 'What Guides Us',
    convictionsTitle: 'The convictions that shape who we are.',
    convictions: [
      { _key: 'c-1', title: 'Christ At The Centre', body: 'Jesus is our message, our model and our pursuit. Everything we believe, teach and do flows from our love for Him.' },
      { _key: 'c-2', title: 'The Word Above All', body: 'We are committed to the undiluted Word of God. It is our foundation, our guide and the truth by which we live.' },
      { _key: 'c-3', title: 'Growth Is Our Culture', body: 'We believe every believer is called to grow. Through discipleship, fellowship and intentional spiritual formation, we help people become all God has called us to be.' },
      { _key: 'c-4', title: 'A Life That Reflects Christ', body: 'Our faith must find expression in our everyday lives. We are called to carry the nature, love and character of Jesus into our homes, communities and everywhere we find ourselves.' },
    ],
    journeyEyebrow: 'What This Looks Like',
    journeyTitle: 'Encounter. Establish. Express.',
    journeyBody:
      'The journey of becoming more like Christ is reflected in how we gather, how we grow and how we live.',
    journeySteps: [
      { _key: 'j-1', title: 'Encounter', body: 'We gather to worship, encounter God\'s presence, receive His Word and grow together as a family of believers.' },
      { _key: 'j-2', title: 'Establish', body: 'We are committed to building lives through sound biblical teaching, intentional discipleship and spiritual growth, establishing people firmly in Christ.' },
      { _key: 'j-3', title: 'Express', body: 'We take the life of Christ beyond our gatherings. Through our everyday lives, service, love and expressions of faith, we make Him known everywhere.' },
    ],
  })

  // --- services ---
  await serverClient.createIfNotExists({ _id: 'service-saturday', _type: SERVICE }, {
    title: 'Saturday Service',
    weekday: 'saturday',
    startTime: '14:00',
    endTime: '16:30',
    description:
      'Weekly gathering for worship, the Word and fellowship as a family of believers.',
    isActive: true,
  })

  // --- expressions ---
  await serverClient.createIfNotExists(
    { _id: 'expression-school-invasion', _type: EXPRESSION },
    {
      title: 'School Invasion Programme',
      summary: 'An outreach expression taking the culture of the house into schools.',
      published: true,
    },
  )
  await serverClient.createIfNotExists({ _id: 'expression-school-of-destiny', _type: EXPRESSION }, {
    title: 'School of Destiny',
    summary: 'Draft expression.',
    published: false,
  })
  await serverClient.createIfNotExists({ _id: 'expression-ityac', _type: EXPRESSION }, {
    title: 'ITYAC',
    summary: 'Draft expression.',
    published: false,
  })
  await serverClient.createIfNotExists({ _id: 'expression-sound-and-beyond', _type: EXPRESSION }, {
    title: 'Sound and Beyond Worship Meeting',
    summary: 'Draft expression.',
    published: false,
  })
  await serverClient.createIfNotExists({ _id: 'expression-3-nights-of-mercy', _type: EXPRESSION }, {
    title: '3 Nights of Mercy',
    summary: 'Draft expression.',
    published: false,
  })
  await serverClient.createIfNotExists({ _id: 'expression-campus-minna', _type: EXPRESSION }, {
    title: 'Campus Fellowship - Minna',
    summary: 'Draft expression.',
    published: false,
  })
  await serverClient.createIfNotExists({ _id: 'expression-weekly-services', _type: EXPRESSION }, {
    title: 'Weekly Services',
    summary: 'Draft expression.',
    published: false,
  })

  // --- projects ---
  await serverClient.createIfNotExists(
    { _id: 'project-mount-zion', _type: PROJECT },
    {
      title: 'Project Mount Zion',
      slug: { current: 'project-mount-zion' },
      category: 'Infrastructure',
      summary: 'Infrastructure project for the church building.',
      story:
        'Placeholder story text. Flagged in OPEN ITEMS — client to provide final copy.',
      startDate: '2027-01-01',
      endDate: '2027-12-31',
      published: false,
    },
  )
  await serverClient.createIfNotExists(
    { _id: 'project-furnish-the-house', _type: PROJECT },
    {
      title: 'Furnish the House',
      slug: { current: 'furnish-the-house' },
      category: 'Infrastructure',
      summary: 'Tables, chairs, altar items.',
      story: 'Placeholder story text. Flagged in OPEN ITEMS.',
      startDate: '2027-01-01',
      endDate: '2027-12-31',
      published: false,
    },
  )
  await serverClient.createIfNotExists(
    { _id: 'project-adopt-a-student', _type: PROJECT },
    {
      title: 'Adopt a Student',
      slug: { current: 'adopt-a-student' },
      category: 'Education',
      summary: 'School fees support for students.',
      story: 'Placeholder story text. Flagged in OPEN ITEMS.',
      startDate: '2027-01-01',
      endDate: '2027-12-31',
      published: false,
    },
  )

  console.log('Seed complete.')
}

main().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
