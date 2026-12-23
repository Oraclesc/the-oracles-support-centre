// Remove templated filler from the 78 Rider–Waite card guides and add original visual observations.
// This build step intentionally leaves Marseille guides, redirects, robots directives and sitemap entries untouched.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const root = path.join(__dirname, "..");
const load = (file, name) => {
  const box = {};
  vm.createContext(box);
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8") + `;this.out=${name};`, box);
  return box.out;
};
const slug = n => n.toLowerCase().replace(/the /g, "the-").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".html";
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const notesFile = path.join(root, "data/card-notes.json");
if (!fs.existsSync(notesFile)) throw new Error("Missing data/card-notes.json");
const notes = JSON.parse(fs.readFileSync(notesFile, "utf8"));
const files = load("data/tarot-data.js", "tarotCards").map(c => slug(c.name));
for (const file of files) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) throw new Error(`Missing card guide: ${file}`);
  let html = fs.readFileSync(full, "utf8");
  html = html.replace(/<article class="tool-card"><h2>([^<]+)<\\/h2>[\\s\\S]*?<\\/article>/g,
    (block, heading) => /^(Upright|Reversed) Meaning$/.test(heading) ? block : "");
  html = html.replace(/<section\\b[^>]*>(?:(?!<\\/section>)[\\s\\S])*?<\\/section>/g, block =>
    /<h2>(Worked example|Reflection Questions)/.test(block) ? "" : block);
  html = html.replace(/ At its centre is [^<.]* through \\w+ themes\\./, "");
  html = html.replace(/ Rather than treating the card as a fixed prediction,[^<]*/, "");
  html = html.replace(/<p><strong>Reading check:<\\/strong>[\\s\\S]*?<\\/p>/, "");
  if (notes[file]) {
    const paragraphs = notes[file].map(p => `<p>${esc(p)}</p>`).join("");
    const own = `<section class="tool-panel" style="margin-top:22px"><h2>In the picture</h2>${paragraphs}</section>`;
    if (html.includes('<div class="tool-grid"')) html = html.replace('<div class="tool-grid"', own + '<div class="tool-grid"');
    else throw new Error(`Could not locate card content insertion point in ${file}`);
  }
  fs.writeFileSync(full, html);
}
const missing = files.filter(file => !Object.prototype.hasOwnProperty.call(notes, file));
if (missing.length) throw new Error(`Missing original card notes for: ${missing.join(", ")}`);
console.log(`Trimmed ${files.length} Rider–Waite card guides and inserted ${Object.keys(notes).length} original note sets. Sitemap and existing page URLs were not changed.`);
