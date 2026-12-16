import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, it } from "vitest";
import v1Composers from "@/data/composers.json";
import v1Works from "@/data/compositions.json";

const bundle = { window: { ROE_DATA: { composers: v1Composers, compositions: v1Works } } };
runInNewContext(readFileSync("public/common/data.js", "utf8"), bundle);

const addedComposers = {
  "michael-haydn": 1,
  "luigi-cherubini": 1,
  "gabriel-faure": 1,
  "maurice-durufle": 1,
  "turlough-ocarolan": 2,
  "john-field": 2,
  "charles-villiers-stanford": 3,
  "ina-boyle": 2,
};
const addedRequiems = {
  "michael-haydn-requiem": "michael-haydn",
  "cherubini-requiem-c-minor": "luigi-cherubini",
  "faure-requiem": "gabriel-faure",
  "durufle-requiem": "maurice-durufle",
  "schumann-requiem": "robert-schumann",
  "saint-saens-requiem": "camille-saint-saens",
  "dvorak-requiem": "antonin-dvorak",
  "hindemith-lilacs-requiem": "paul-hindemith",
  "stravinsky-requiem-canticles": "igor-stravinsky",
  "stanford-requiem": "charles-villiers-stanford",
};
const composers = Object.keys(addedComposers);
const works = v1Works.filter(work => composers.includes(work.composerId) || Object.hasOwn(addedRequiems, work.id));

it("ships matching composers and Requiems in both editions", () => {
  expect(works).toHaveLength(18);
  for (const [id, count] of Object.entries(addedComposers)) {
    const composer = v1Composers.find(item => item.id === id);
    expect(composer?.compositionIds).toHaveLength(count);
    expect(bundle.window.ROE_DATA.composers.find(item => item.id === id)).toEqual(composer);
  }
  for (const work of works) {
    expect(bundle.window.ROE_DATA.compositions.find(item => item.id === work.id)).toEqual(work);
    expect(v1Composers.find(item => item.id === work.composerId)?.compositionIds).toContain(work.id);
    expect(bundle.window.ROE_DATA.composers.find(item => item.id === work.composerId)?.compositionIds).toContain(work.id);
  }
  for (const [id, composerId] of Object.entries(addedRequiems)) {
    expect(works.find(item => item.id === id)).toMatchObject({ composerId, genre: "requiem" });
  }
});

it.each(["en-GB", "af-ZA", "es-ES", "fr-FR", "pl-PL"])("provides matching localized record fields in %s", (locale) => {
  for (const [namespace, ids, fields] of [
    ["composers", composers, ["name", "shortName", "nationality", "birthPlace", "biography"]],
    ["compositions", works.map(item => item.id), ["title", "description", "instrumentation", "significance"]],
  ] as const) {
    const v1 = JSON.parse(readFileSync(`public/locales/${locale}/${namespace}.json`, "utf8"));
    const v2 = locale === "en-GB"
      ? Object.fromEntries(bundle.window.ROE_DATA[namespace].map(record => [record.id, record]))
      : JSON.parse(readFileSync(`public/locales-src/${locale}/${namespace}.json`, "utf8"));
    for (const id of ids) {
      for (const field of fields) {
        expect(v1[id]?.[field], `${id}.${field}`).toMatch(/\S/);
        expect(v2[id]?.[field], `${id}.${field}`).toBe(v1[id][field]);
      }
      if (namespace === "compositions" && works.find(work => work.id === id)?.key) {
        expect(v1[id].key).toMatch(/\S/);
        expect(v2[id].key).toBe(v1[id].key);
      }
    }
  }
});
