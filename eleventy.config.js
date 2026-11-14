import { HtmlBasePlugin } from "@11ty/eleventy";

export default function (eleventyConfig) {
  // Rewrites "/about/" style links so the site also works under a GitHub Pages sub-path (--pathprefix).
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // The CMS admin page must be copied as-is, not rendered as a template.
  eleventyConfig.ignores.add("src/admin/**");
  eleventyConfig.addPassthroughCopy({
    "src/admin": "admin",
    "src/images": "images",
    "src/css": "css",
  });

  for (const name of ["posts", "updates", "projects"]) {
    eleventyConfig.addCollection(name, (api) =>
      api.getFilteredByGlob(`src/${name}/*.md`).sort((a, b) => b.date - a.date),
    );
  }

  eleventyConfig.addFilter("readableDate", (date, lang) =>
    new Date(date).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
  );
}

export const config = {
  dir: { input: "src" },
  // Posts come from the phone editor, so never run them through Nunjucks: a stray "{{" would break the build.
  markdownTemplateEngine: false,
  htmlTemplateEngine: "njk",
};
