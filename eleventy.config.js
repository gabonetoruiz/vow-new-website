import { HtmlBasePlugin } from "@11ty/eleventy";
import fs from "node:fs";
import path from "node:path";
import icon from "./lib/icon.js";

export default function (eleventyConfig) {
  // Write root-absolute URLs in templates ("/gallery/", "/assets/img/x.jpg"). This plugin prefixes them with
  // the site's path prefix at build time, so the same source works on GitHub Pages (/vow-new-website/) and
  // on a custom domain (/). Set the prefix with the PATH_PREFIX environment variable.
  eleventyConfig.addPlugin(HtmlBasePlugin);
  // Files in assets are copied as they are; without this the animation .html files are also built as pages (sitemap.xml)
  eleventyConfig.ignores.add("src/assets/**");

  // {% icon "Calendar03", "extra-class" %}: every icon on the site, from HugeIcons (see lib/icon.js)
  eleventyConfig.addShortcode("icon", icon);

  // Hero B (video) is saved for V2. While it is switched off in _data/heroVariants.json, its files stay in the
  // project but are left out of the published site.
  const heroB = JSON.parse(fs.readFileSync("src/_data/heroVariants.json", "utf8")).includes("b");
  if (!heroB) {
    eleventyConfig.on("eleventy.after", ({ dir }) => {
      for (const file of ["css/hero-b.css", "js/hero-b.js", "assets/video"]) {
        fs.rmSync(path.join(dir.output, file), { recursive: true, force: true });
      }
    });
  }

  // Files copied as-is into the built site
  eleventyConfig.addPassthroughCopy({
    "src/assets": "assets",
    "src/css": "css",
    "src/js": "js",
    "src/robots.txt": "robots.txt",
    "src/_redirects": "_redirects",
  });
  eleventyConfig.addWatchTarget("src/css/");
  eleventyConfig.addWatchTarget("src/js/");

  // {{ "2026-03-14" | dateLong }} -> "March 14, 2026"
  eleventyConfig.addFilter("dateLong", (value) =>
    new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(value))
  );

  // {{ items | json }} for inline structured data
  eleventyConfig.addFilter("json", (value) => JSON.stringify(value));

  // Section headings of a page (<h2 id="...">), for the "On this page" list on the legal pages
  eleventyConfig.addFilter("headings", (html) =>
    [...String(html).matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/gs)].map(([, id, text]) => ({ id, text }))
  );

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    pathPrefix: process.env.PATH_PREFIX || "/",
    templateFormats: ["njk", "html", "md"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
