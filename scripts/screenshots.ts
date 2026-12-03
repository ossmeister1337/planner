// Captures product screenshots of the demo trip for the landing page.
//
//   npx playwright install chromium            # once
//   DEMO_PASSWORD=... npm run screenshots
//
// Env:
//   SCREENSHOT_BASE_URL  App to capture (default: NEXT_PUBLIC_APP_URL or the Railway URL)
//   DEMO_USERNAME        Default 'tripline-demo' (created by `DEMO_PASSWORD=... npm run db:seed`)
//   DEMO_PASSWORD        Required
//
// Writes optimised WebP files to public/screenshots/ and rebuilds
// app/opengraph-image.jpg. Commit the results; the landing page swaps its
// live mockups for these files automatically. Dev-only – not part of the build.
// Runs with Node's built-in TypeScript support (Node 22.18+ / 24).

import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright";
import sharp from "sharp";

const BASE = (process.env.SCREENSHOT_BASE_URL || process.env.NEXT_PUBLIC_APP_URL || "https://planner-production-8db26387.up.railway.app").replace(/\/+$/, "");
const USERNAME = process.env.DEMO_USERNAME || "tripline-demo";
const PASSWORD = process.env.DEMO_PASSWORD;
const TRIP_NAME = "Lissabon & Sintra";
const OUT_DIR = fileURLToPath(new URL("../public/screenshots/", import.meta.url));

if (!PASSWORD) {
  console.error("DEMO_PASSWORD is not set. Create the demo account with `DEMO_PASSWORD=... npm run db:seed` first.");
  process.exit(1);
}

async function save(page: Page, name: string, maxWidth: number) {
  const png = await page.screenshot({ type: "png" });
  const file = `${OUT_DIR}${name}.webp`;
  const info = await sharp(png).resize({ width: maxWidth, withoutEnlargement: true }).webp({ quality: 80, effort: 6 }).toFile(file);
  console.log(`✓ ${name}.webp  ${info.width}×${info.height}  ${Math.round(info.size / 1024)} KB`);
}

async function settle(page: Page, ms = 600) {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(ms);
}

async function login(context: BrowserContext): Promise<string> {
  const page = await context.newPage();
  await page.goto(`${BASE}/login`);
  await page.locator("#username").fill(USERNAME);
  await page.locator("#password").fill(PASSWORD!);
  await page.locator('form button[type="submit"]').click();
  await page.waitForURL(/\/trips/, { timeout: 20_000 });
  await page.goto(`${BASE}/trips`);
  await page.getByRole("link", { name: new RegExp(TRIP_NAME) }).first().click();
  await page.waitForURL(/\/trips\/[0-9a-f-]{36}/);
  const url = page.url();
  await page.close();
  return url;
}

async function openTab(page: Page, name: string) {
  await page.getByRole("tab", { name }).click();
  await settle(page);
}

async function desktop(browser: Browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: "et-EE", reducedMotion: "reduce" });
  const tripUrl = await login(context);
  const page = await context.newPage();

  await page.goto(tripUrl);
  await settle(page, 2500); // map tiles beside the timeline
  await save(page, "timeline-desktop", 1440);

  await openTab(page, "Kaart");
  await page.waitForTimeout(2500);
  await save(page, "map-desktop", 1440);

  await openTab(page, "Ajajoon");
  const pena = page.locator("li", { hasText: "Pena palee" }).first();
  await pena.getByRole("button").first().click();
  await pena.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -140));
  await settle(page, 1500);
  await save(page, "stop-expanded-desktop", 1440);

  await page.evaluate(() => window.scrollTo(0, 0));
  await openTab(page, "Kulud");
  await save(page, "costs-desktop", 1440);

  await openTab(page, "Ajajoon");
  await page.getByRole("button", { name: "Jaga", exact: true }).click();
  await page.getByRole("dialog").waitFor();
  await settle(page, 800);
  await save(page, "share-desktop", 1440);

  await context.close();
}

async function mobile(browser: Browser) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: "et-EE",
    reducedMotion: "reduce",
  });
  const tripUrl = await login(context);
  const page = await context.newPage();
  await page.goto(tripUrl);
  await settle(page, 1000);
  await save(page, "timeline-mobile", 780);

  await openTab(page, "Kaart");
  await page.waitForTimeout(2500);
  await save(page, "map-mobile", 780);
  await context.close();
}

await mkdir(OUT_DIR, { recursive: true });
console.log(`Capturing ${BASE} as ${USERNAME}`);
const browser = await chromium.launch();
try {
  await desktop(browser);
  await mobile(browser);
} catch (err) {
  console.error(err);
  console.error("\nIf Chromium is missing, run: npx playwright install chromium");
  process.exitCode = 1;
} finally {
  await browser.close();
}

if (!process.exitCode) {
  await import("./og-image.mjs");
}
