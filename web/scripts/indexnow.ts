/**
 * Notify IndexNow (Bing, Yandex, Seznam, Naver, Yep and others - NOT Google) about new, updated
 * or deleted URLs. Run it after a production deploy:
 *
 *   npm run indexnow                          # every URL in the sitemaps
 *   npm run indexnow -- /products/gfci-adapter /about   # only these (paths or full URLs)
 *   npm run indexnow -- --dry-run             # print what would be sent
 *
 * Google ignores IndexNow; keep submitting the sitemaps in Search Console.
 * Requires the key file web/public/<INDEXNOW_KEY>.txt to be live on the production host.
 */
import { INDEXNOW_KEY, SITE_URL, absUrl } from "../src/lib/seo";
import { allSitemapUrls } from "../src/lib/sitemaps";

const ENDPOINT = "https://api.indexnow.org/indexnow";
const MAX_URLS_PER_POST = 10000;

async function main() {
  const args = process.argv.slice(2);
  const dry = args.includes("--dry-run");
  const given = args.filter((a) => !a.startsWith("--"));
  const urls = Array.from(new Set(given.length ? given.map((a) => absUrl(a)) : allSitemapUrls()));
  const host = new URL(SITE_URL).host;

  const offHost = urls.filter((u) => new URL(u).host !== host);
  if (offHost.length) {
    console.error(`Refusing to submit URLs outside ${host}:`, offHost);
    process.exit(1);
  }

  if (dry) {
    console.log(`[dry run] ${urls.length} URL(s) for ${host}:\n${urls.join("\n")}`);
    return;
  }

  const keyLocation = `${SITE_URL}/${INDEXNOW_KEY}.txt`;
  const keyCheck = await fetch(keyLocation);
  if (!keyCheck.ok || (await keyCheck.text()).trim() !== INDEXNOW_KEY) {
    console.error(`Key file not live at ${keyLocation} (HTTP ${keyCheck.status}). Deploy first, then re-run.`);
    process.exit(1);
  }

  for (let i = 0; i < urls.length; i += MAX_URLS_PER_POST) {
    const chunk = urls.slice(i, i + MAX_URLS_PER_POST);
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation, urlList: chunk }),
    });
    // 200/202 = accepted. 400 bad request, 403 key mismatch, 422 URLs don't match host, 429 too many.
    console.log(`Submitted ${chunk.length} URL(s): HTTP ${res.status} ${res.statusText}`);
    if (res.status !== 200 && res.status !== 202) {
      console.error(await res.text());
      process.exit(1);
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
