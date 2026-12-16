import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

const publicDir = resolve(import.meta.dirname, "../../public");
const read = (path: string) => readFileSync(resolve(publicDir, path), "utf8");
const runtime = read("common/i18n.js");
const scriptUrl = "file:///requiem/public/common/i18n.js";

type Locale = {
  lang: string;
  ui: Record<string, string>;
  fallbackUi?: Record<string, string>;
};

function readBundle(lang: string) {
  const window = { ROE_LOCALE: undefined as Locale | undefined };
  runInNewContext(read(`common/locales/${lang}.js`), { window });
  return window.ROE_LOCALE!;
}

function startRuntime(lang = "") {
  const scripts: HTMLScriptElement[] = [];
  const window = {
    ROE_DATA: {},
    ROE_LOCALE: null as Locale | null,
    ROE_I18N: undefined as { ready: Promise<unknown>; t: (key: string, vars?: Record<string, unknown>) => string } | undefined,
  };
  runInNewContext(runtime, {
    window,
    URL,
    URLSearchParams,
    location: { search: lang ? `?lang=${lang}` : "", pathname: "/public/index.html" },
    navigator: { languages: [] },
    localStorage: { getItem: () => null, setItem: () => {} },
    document: {
      currentScript: { src: scriptUrl },
      documentElement: {},
      createElement: (tag: string) => ({ tag }),
      head: { append: (element: HTMLScriptElement & { tag: string }) => {
        if (element.tag === "script") scripts.push(element);
      } },
      querySelector: () => null,
      getElementById: () => ({}),
    },
  });
  const { ready, t } = window.ROE_I18N!;
  return { ready, t, scripts, load: (locale: Locale | null) => {
    window.ROE_LOCALE = locale;
    scripts[0].onload!(new Event("load"));
    return ready;
  } };
}

describe("V2 UI catalog", () => {
  it("keeps the generated English script in sync with the authoritative JSON", () => {
    expect(readBundle("en-GB")).toEqual({ lang: "en-GB", ui: JSON.parse(read("locales-src/en-GB/ui.json")) });
  });

  it("loads the default English catalog as a local classic script before translating", async () => {
    const { scripts, t, load } = startRuntime();
    expect(scripts.map(script => script.src)).toEqual([new URL("locales/en-GB.js", scriptUrl).href]);
    expect(scripts[0].type).toBeUndefined();
    expect(t("home.title")).toBe("home.title");
    await load(readBundle("en-GB"));
    expect(t("home.title")).toBe("Requiem of Everything");
    expect(t("hall.performers", { count: 1 })).toBe("1 performer on stage");
    expect(t("hall.performers", { count: 0 })).toBe("0 performers on stage");
    expect(t("lexicon.term.tookShape", { eras: "Baroque" })).toBe("Took shape in the Baroque era");
    expect(t("lexicon.term.tookShape")).toBe("Took shape in the {eras} era");
  });

  it("prefers translated plural forms, then English defaults, then the key", async () => {
    const { scripts, t, load } = startRuntime("pl-PL");
    expect(scripts.map(script => script.src)).toEqual([new URL("locales/pl-PL.js", scriptUrl).href]);
    const en = readBundle("en-GB").ui;
    await load({
      lang: "pl-PL",
      ui: {
        "hall.performers_other": "{count} wykonawców na scenie",
        "hall.tooltip.player": "Wykonawca",
        "home.title": "",
      },
      fallbackUi: {
        "hall.performers_few": en["hall.performers_few"],
        "hall.tooltip.player_other": en["hall.tooltip.player_other"],
        "home.title": en["home.title"],
      },
    });
    expect(t("hall.performers", { count: 3 })).toBe("3 wykonawców na scenie");
    expect(t("hall.tooltip.player", { count: 3 })).toBe("3 players");
    expect(t("hall.tooltip.player")).toBe("Wykonawca");
    expect(t("home.title")).toBe("Requiem of Everything");
    expect(t("missing.key")).toBe("missing.key");
  });

  it("keeps key fallback when a loaded script provides no catalog", async () => {
    const { t, load } = startRuntime();
    await load(null);
    expect(t("home.title")).toBe("home.title");
  });

  it("rejects readiness when the locale script fails to load", async () => {
    const { scripts, ready } = startRuntime();
    scripts[0].onerror!(new Event("error"));
    await expect(ready).rejects.toThrow("Could not load locale en-GB");
  });
});
