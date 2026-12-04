import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET,
  },
  // https://whoismilesguo.sanity.studio (www.whoismilesguo.info/studio redirects here via STUDIO_URL)
  studioHost: 'whoismilesguo',
  deployment: {
    appId: 'zyjh4h93unuaijwher263i5r',
  },
})
