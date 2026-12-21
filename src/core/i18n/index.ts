import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

const files = import.meta.glob("/src/locales/*/*.json", {
  eager: true,
}) as Record<string, { default: Record<string, unknown> }>;

const resources: Record<string, Record<string, Record<string, unknown>>> = {};

for (const path in files) {
  const parts = path.split("/");
  const lng = parts[parts.length - 2];
  const ns = parts[parts.length - 1].replace(".json", "");
  resources[lng] ??= {};
  resources[lng][ns] = files[path].default;
}

const rtlLanguages = ["ar", "he", "fa", "ur"];

export function applyDirection(lng: string) {
  const dir = rtlLanguages.includes(lng) ? "rtl" : "ltr";
  document.documentElement.setAttribute("dir", dir);
  document.documentElement.setAttribute("lang", lng);
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "ar",
    supportedLngs: ["ar", "en"],
    defaultNS: "common",
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
      lookupLocalStorage: "lng",
    },
  });

applyDirection(i18n.language);
i18n.on("languageChanged", applyDirection);

export default i18n;
