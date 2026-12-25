import { defineConfig, devices } from '@playwright/test';

// Viewports are locked by the spec. Mobile is the primary target and runs first.
//
// webServer uses `astro preview` (already a pinned dependency of the `web`
// workspace) instead of `npx --yes serve`. `serve` is not a project
// dependency, so `npx --yes serve` would silently reach out to the network
// to fetch an unpinned package on every fresh checkout/CI run. `astro
// preview` serves the same static `web/dist` output, defaults to port 4321,
// and requires no extra install.
//
// E2E_PORT moves the server when another project already holds 4321, which
// reuseExistingServer would otherwise test in this site's place.
const PORT = process.env.E2E_PORT ?? '4321';

export default defineConfig({
  testDir: './tests',
  webServer: {
    command: `npm run build -w web && npm run preview -w web -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    // Astro 7 auto-detects an agentic environment (e.g. Claude Code) and
    // daemonizes `astro preview` in that case: the foreground process
    // prints its status and exits immediately, which Playwright reports as
    // "Process from config.webServer exited early." ASTRO_PREVIEW_BACKGROUND
    // opts out of that auto-detection so the server stays in the foreground
    // process Playwright spawned and is watching.
    //
    // PUBLIC_CONTACT_*: her real number lives only in .env (spec 3.1: the
    // repo must not make it scrapable). Tests build with this obviously fake
    // one instead; a variable set here beats the .env file.
    //
    // PUBLIC_SAMPLE_REVIEWS: tests cover the reviews with the placeholder ones,
    // which other builds leave out (web/src/lib/sanity/mock-reviews.ts).
    env: {
      ASTRO_PREVIEW_BACKGROUND: '1',
      PUBLIC_CONTACT_PHONE: '+972-50-000-0000',
      PUBLIC_CONTACT_WHATSAPP: 'https://wa.me/972500000000',
      PUBLIC_SAMPLE_REVIEWS: '1',
    },
  },
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [
    {
      name: 'mobile',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
      },
    },
    {
      name: 'tablet',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 820, height: 1180 },
      },
    },
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
});
