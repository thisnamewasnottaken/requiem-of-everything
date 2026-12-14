import { renderEntityDiagram } from "./architecture-docs-diagrams.mjs";

const entities = [
  ["composers", "Composers"],
  ["compositions", "Works"],
  ["eras", "Eras"],
  ["events", "Events"],
  ["instruments", "Instruments"],
  ["terms", "Lexicon terms"],
];
const dataPath = "public/common/data.js";
const termsPath = "public/common/terms-base.js";
const samplePath = "public/samples/manifest.json";
const localePath = "public/common/locales/es-ES.js";

function readAssignment(source, global) {
  const assignment = source.match(new RegExp(`^window\\.${global}\\s*=\\s*([\\s\\S]+?);?\\s*$`));
  if (!assignment) throw new Error(`Expected JSON assignment to window.${global}`);
  return JSON.parse(assignment[1]);
}

function summarize(records) {
  return { count: records.length, keys: new Set(records.flatMap(Object.keys)) };
}

function entity(name, record, fields) {
  const attributes = fields.map(([type, key, constraint]) => {
    if (record && !record.keys.has(key)) throw new Error(`Missing diagram field: ${name}.${key}`);
    return `    ${type} ${key}${constraint ? ` ${constraint}` : ""}`;
  });
  return [`  ${name} {`, ...attributes, "  }"];
}

export function renderDataArchitecture(readSource, rootPrefix = "../../../") {
  const link = (path) => `[\`${path}\`](${rootPrefix}${path})`;
  const v2 = readAssignment(readSource(dataPath), "ROE_DATA");
  const terms = readAssignment(readSource(termsPath), "ROE_TERMS_BASE");
  const locale = readAssignment(readSource(localePath), "ROE_LOCALE");
  const v2Schema = Object.fromEntries(entities.map(([key]) => [key, summarize(key === "terms" ? terms : v2[key])]));
  const samples = JSON.parse(readSource(samplePath));
  const layers = Object.values(samples).flatMap(({ layers }) => layers);
  const sampleCount = new Set(layers.flatMap(({ notes }) => Object.values(notes))).size;
  const core = renderEntityDiagram([
    '  ERA o|..o{ COMPOSER : classifies',
    '  COMPOSER ||..o{ WORK : writes',
    '  COMPOSER ||..o| LIFE_ARC : has',
    '  LIFE_ARC ||--o{ LIFE_LINK : contains',
    '  LIFE_LINK }o..o| EVENT : references',
    '  LIFE_LINK }o..o| COMPOSER : references',
    ...entity("COMPOSER", v2Schema.composers, [["string", "id", "PK"], ["int", "birthYear"], ["int", "deathYear"], ["string", "nationality"], ["string", "era", "FK"]]),
    ...entity("ERA", v2Schema.eras, [["string", "id", "PK"], ["int", "startYear"], ["int", "endYear"]]),
    ...entity("WORK", v2Schema.compositions, [["string", "id", "PK"], ["string", "composerId", "FK"], ["int", "yearComposed"]]),
    ...entity("EVENT", v2Schema.events, [["string", "id", "PK"], ["int", "year"], ["string", "region"]]),
    ...entity("LIFE_ARC", null, [["string", "composerId", "PK, FK"], ["array", "pts"], ["array", "sources"]]),
    ...entity("LIFE_LINK", null, [["int", "year"], ["string", "kind"], ["string", "ref"]]),
  ]);
  const listening = renderEntityDiagram([
    '  TERM }o..o{ WORK : illustrates',
    '  HALL_PIECE }o..|| HALL_LAYOUT : adapts',
    '  HALL_LAYOUT }o..o{ SECTION : places',
    '  SECTION }o..o| INSTRUMENT : describes',
    '  SECTION }o..o| AUDIO_PATCH : plays',
    '  AUDIO_PATCH ||--|{ SAMPLE_LAYER : contains',
    ...entity("TERM", v2Schema.terms, [["string", "id", "PK"], ["array", "exampleCompositionIds", "FK"]]),
    ...entity("WORK", v2Schema.compositions, [["string", "id", "PK"], ["string", "instrumentation"]]),
    ...entity("HALL_PIECE", null, [["string", "id", "PK"], ["string", "era", "FK"]]),
    ...entity("HALL_LAYOUT", null, [["string", "era", "PK"]]),
    ...entity("SECTION", null, [["string", "key", "PK"], ["string", "patch"]]),
    ...entity("INSTRUMENT", v2Schema.instruments, [["string", "id", "PK"], ["string", "family"]]),
    ...entity("AUDIO_PATCH", null, [["string", "name", "PK"]]),
    ...entity("SAMPLE_LAYER", null, [["array", "vel"], ["map", "notes"]]),
  ]);
  const overlays = renderEntityDiagram([
    '  LOCALE ||--|{ NAMESPACE : bundles',
    '  NAMESPACE ||--o{ TRANSLATED_ENTRY : contains',
    ...entity("LOCALE", summarize([locale]), [["string", "lang", "PK"], ["map", "ui"], ["map", "composers"], ["map", "lives"]]),
    ...entity("NAMESPACE", null, [["string", "name"]]),
    ...entity("TRANSLATED_ENTRY", null, [["string", "key"], ["value", "translation"]]),
  ]);
  const inventory = entities.flatMap(([key, title]) => {
    const v1Path = `src/data/${key}.json`;
    const v1 = summarize(JSON.parse(readSource(v1Path)));
    const current = v2Schema[key];
    const different = [...new Set([...v1.keys, ...current.keys])].filter((field) => v1.keys.has(field) !== current.keys.has(field)).sort();
    const presentInBoth = [...current.keys].filter((field) => v1.keys.has(field)).sort().map((key) => `\`${key}\``).join(", ");
    const differences = different.map((field) => `\`${field}\` (V${v1.keys.has(field) ? "1" : "2"} only)`).join(", ");
    return `| ${title} | ${v1.count} · ${link(v1Path)} | ${current.count} · ${link(key === "terms" ? termsPath : dataPath)} | ${[presentInBoth, differences].filter(Boolean).join("; ")} |`;
  });
  return [
    "#### Timeline, people and relationships",
    "The V2 timeline model is shown below; each life link refers to either an event or a composer according to its kind. Locale overlays translate records by ID rather than adding another identity. Places, traditions, confidence and rights are not shipped entities.",
    core,
    "#### Lexicon, orchestration and audio",
    "The two clusters are separate: a Lexicon term can cite works, while Hall uses its own signature-piece and section definitions. Keys for Hall objects and audio patches are shown as logical names; the manifest does not contain the hosted fallback patches.",
    listening,
    "#### Locale overlays",
    `Non-English V2 bundles have a language tag and named dictionaries; a key identifies UI text or the ID of the base record being translated. The Spanish bundle (${link(localePath)}) contains these namespaces: ${Object.keys(locale).filter((key) => key !== "lang").sort().map((key) => `\`${key}\``).join(", ")}. The locale is not the identity of a composer or work.`,
    overlays,
    "#### Bundled record inventory",
    "Counts and field names are derived from the published datasets; a field can be optional. V2 term counts here cover the base records, not the separate Lexicon additions.",
    "| Entity | React V1 | Static V2 | Observed fields across all records |\n| --- | --- | --- | --- |\n" + inventory.join("\n"),
    `The ${link(samplePath)} supplies ${Object.keys(samples).length} bundled patches, ${layers.length} velocity layers and ${sampleCount} distinct sample URLs. Sample data and locale overlays are separate from the core record inventory.`,
  ].join("\n\n");
}
