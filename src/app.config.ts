/*
  The app's names in one file. The pages, the server and vite.config.ts all
  import from here. This file is bundled for the browser: plain values only.

  An agent proving that an edit reaches the browser can change `tagline`:
  the home page shows it.
*/
export const app = {
  name: "Coder Cloud Staging Test",
  slug: "coder-cloud-staging-test",
  tagline: "A small sample app for checking a cloud workspace end to end.",
  /* Local development. A workspace sets PORT, which wins over this. */
  devPort: 3000,
} as const;
