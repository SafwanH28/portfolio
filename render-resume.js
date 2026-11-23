// Turns public/Safwan_Haque_Resume.pdf into public/resume.svg for the in-page viewer.
// Run it again whenever the PDF changes:  npm run resume
// Vector output, so the page stays sharp at any zoom, and text is drawn as outlines so it
// looks identical everywhere without shipping the résumé's fonts.
import { readFileSync, writeFileSync } from "node:fs";
import * as mupdf from "mupdf";

const doc = mupdf.Document.openDocument(readFileSync("public/Safwan_Haque_Resume.pdf"), "application/pdf");
if (doc.countPages() !== 1) console.warn(`The PDF has ${doc.countPages()} pages; the viewer only shows the first.`);

const page = doc.loadPage(0);
const out = new mupdf.Buffer();
const writer = new mupdf.DocumentWriter(out, "svg", "text=path");
page.run(writer.beginPage(page.getBounds()), mupdf.Matrix.identity);
writer.endPage();
writer.close();

const svg = out.asString();
writeFileSync("public/resume.svg", svg);
const [, , width, height] = page.getBounds();
console.log(`public/resume.svg written: ${Math.round(svg.length / 1024)} KB, ${width} x ${height} pt`);
