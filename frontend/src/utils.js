// "The Hunger Games (The Hunger Games, #1)" -> title + series
export function splitTitle(full = "") {
  const m = full.match(/^(.*?)\s*\((.+)\)\s*$/);
  return m ? { title: m[1], series: m[2] } : { title: full, series: null };
}

// Goodbooks includes placeholder "nophoto" images for some books
export function hasCover(url) {
  return Boolean(url) && !url.includes("nophoto");
}
