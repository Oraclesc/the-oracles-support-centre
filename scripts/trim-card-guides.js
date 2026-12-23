// Remove only the repeated templated filler from the 78 Rider–Waite card guides.
// Card-specific sections are authored by enrich-card-guides.js and must be preserved.
// This step intentionally leaves Marseille guides, redirects, robots directives and sitemap entries untouched.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const root = path.join(__dirname, "..");
const box = {};
vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(root, "data/tarot-data.js"), "utf8") + ";this.cards=tarotCards;", box);
const slug = n => n.toLowerCase().replace(/the /g, "the-").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".html";
const files = box.cards.map(card => slug(card.name));
for (const file of files) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) throw new Error("Missing card guide: " + file);
  let html = fs.readFileSync(full, "utf8");

  // Remove only the two known generic filler sentences. Do not delete article or section blocks:
  // the content-quality audit requires the Love, Career and Personal Growth sections.
  html = html.replace(/ At its centre is [^<.]* through \w+ themes\./, "");
  html = html.replace(/ Rather than treating the card as a fixed prediction,[^<]*/, "");

  fs.writeFileSync(full, html);
}
console.log("Removed limited templated filler from " + files.length + " Rider–Waite card guides; card-specific sections were preserved.");
