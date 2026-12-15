import { defineConfig } from 'sanity'
import { deskTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { siteSettings, home, about, service, expression, project, supporter } from '../sanity/schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'The Burning Church Global Ministries',
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? '',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production',
  plugins: [deskTool(), visionTool()],
  schema: {
    types: [siteSettings, home, about, service, expression, project, supporter],
  },
})
