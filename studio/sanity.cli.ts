import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || "your-project-id",
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  // The admin panel will live at https://<studioHost>.sanity.studio
  studioHost: process.env.SANITY_STUDIO_HOST,
  // Lets `npm run deploy` update the same studio without asking again.
  deployment: {
    appId: "i3rpn0ervv3ebnqmzufts68h",
  },
});
