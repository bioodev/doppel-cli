import en, { type Locale } from "./locales/en.js";
import es from "./locales/es.js";

const locales: Record<string, Locale> = { en, es };

function detectLang(): string {
  const raw = process.env.LANG ?? process.env.LANGUAGE ?? process.env.LC_ALL ?? "";
  const code = raw.split("_")[0]?.split(".")[0]?.toLowerCase() ?? "";
  return code in locales ? code : "en";
}

const locale: Locale = locales[detectLang()] ?? en;

export const t = (key: keyof Locale): string => locale[key] ?? en[key];

export const tf = (key: keyof Locale, vars: Record<string, string | number>): string =>
  Object.entries(vars).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, String(v)), t(key));

export const tp = (key: keyof Locale, n: number): string => {
  const [singular, plural] = t(key).split("|");
  return (n === 1 ? singular ?? "" : (plural ?? singular ?? "")).replaceAll("{n}", String(n));
};
