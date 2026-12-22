import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const rawSiteUrl = process.env.SITE_URL?.trim();

if (!rawSiteUrl) {
  console.error("缺少 SITE_URL。示例：SITE_URL=https://example.com node seo/generate.mjs");
  process.exit(1);
}

const parsed = new URL(rawSiteUrl);
if (!["http:", "https:"].includes(parsed.protocol)) {
  console.error("SITE_URL 必须使用 http:// 或 https://");
  process.exit(1);
}

if (parsed.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(parsed.hostname)) {
  console.error("正式站点请使用 HTTPS 地址。");
  process.exit(1);
}

const siteUrl = parsed.origin + parsed.pathname.replace(/\/+$/, "");
const lastmod = process.env.LASTMOD?.trim() || new Date().toISOString().slice(0, 10);

if (!/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) {
  console.error("LASTMOD 必须使用 YYYY-MM-DD 格式。");
  process.exit(1);
}

async function render(templateName, outputName) {
  const templatePath = resolve(root, templateName);
  const outputPath = resolve(root, outputName);
  const source = await readFile(templatePath, "utf8");
  const output = source
    .replaceAll("{{SITE_URL}}", siteUrl)
    .replaceAll("{{LASTMOD}}", lastmod);
  await writeFile(outputPath, output, "utf8");
  console.log(`已生成 ${outputName}`);
}

async function writeStaticSeoTags() {
  const indexPath = resolve(root, "index.html");
  let html = await readFile(indexPath, "utf8");
  const pageUrl = `${siteUrl}/`;
  const ogImage = `${siteUrl}/assets/images/yuanshu-og.png`;

  html = html.replace(
    /<!-- seo:canonical:start -->[\s\S]*?<!-- seo:canonical:end -->/,
    `<!-- seo:canonical:start -->\n  <link rel="canonical" href="${pageUrl}">\n  <!-- seo:canonical:end -->`
  );
  html = html.replace(
    /<!-- seo:url:start -->[\s\S]*?<!-- seo:url:end -->/,
    `<!-- seo:url:start -->\n  <meta property="og:url" content="${pageUrl}">\n  <!-- seo:url:end -->`
  );
  html = html.replace(
    /(content=")[^"]*("[^>]*data-seo-image)/g,
    `$1${ogImage}$2`
  );

  await writeFile(indexPath, html, "utf8");
  console.log("已写入 canonical、og:url 与绝对分享图地址");
}

await render("sitemap.template.xml", "sitemap.xml");
await render("robots.template.txt", "robots.txt");
await writeStaticSeoTags();

console.log(`站点地址：${siteUrl}/`);
console.log("正式上线后，请把 sitemap.xml 提交到百度搜索资源平台和 Google Search Console。");
