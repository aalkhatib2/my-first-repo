export const THEME_STORAGE_KEY = "voltiq-theme";

export function readThemeFromDocument() {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}
