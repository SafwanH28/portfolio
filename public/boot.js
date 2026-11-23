// Runs before the page first paints, so a visitor who switched the opening sequence off in
// Settings never sees it flash. Kept as its own tiny file because the site allows no inline scripts.
try {
  if (localStorage.getItem("intro") === "off") document.documentElement.dataset.intro = "off";
} catch {
  // storage is blocked (private window, strict settings): just play the intro as usual
}
