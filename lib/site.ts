/** Public base URL of the app (share links, sitemap, Open Graph). */
export function siteUrl(): string {
  const url = process.env.NEXT_PUBLIC_APP_URL || "https://planner-production-8db26387.up.railway.app";
  return url.replace(/\/+$/, "");
}
