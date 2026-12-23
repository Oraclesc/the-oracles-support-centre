// Remove templated filler from the 78 Rider–Waite card guides.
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
  html = html.replace(/<article class="tool-card"><h2>([^<]+)<[/]h2>[\s\S]*?<[/]article>/g,
    (block, heading) => /^(Upright|Reversed) Meaning$/.test(heading) ? block : "");
  html = html.replace(/<section\b[^>]*>(?:(?!<[/]section>)[\s\S])*?<[/]section>/g, block =>
    /<h2>(Worked example|Reflection Questions)/.test(block) ? "" : block);
  html = html.replace(/ At its centre is [^<.]* through \w+ themes\./, "");
  html = html.replace(/ Rather than treating the card as a fixed prediction,[^<]*/, "");
  html = html.replace(/<p><strong>Reading check:<[/]strong>[\s\S]*?<[/]p>/, "");
  fs.writeFileSync(full, html);
}
console.log("Trimmed templated filler from " + files.length + " Rider–Waite card guides. Sitemap, Marseille guides and existing page URLs were not changed.");
