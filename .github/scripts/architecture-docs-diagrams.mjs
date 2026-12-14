export const palette = {
  ink: "#14100d",
  gold: "#c9a55c",
  parchment: "#e6d8bd",
  cool: "#26343f",
  coolText: "#e0eaff",
  coolStroke: "#a9c4ff",
  earth: "#61452c",
  edge: "#8f7150",
  boundary: "#fbf3e4",
};

const fence = "```";
const theme = {
  theme: "base",
  flowchart: { curve: "linear", nodeSpacing: 24, rankSpacing: 36, padding: 12, diagramPadding: 12 },
  themeVariables: { fontFamily: "Georgia, serif", fontSize: "15px", lineColor: palette.edge },
};
const styles = [
  `  classDef core fill:${palette.ink},stroke:${palette.gold},color:${palette.parchment},stroke-width:2px;`,
  `  classDef actor fill:${palette.earth},stroke:${palette.edge},color:#fff8ea,stroke-width:2px;`,
  `  classDef external fill:${palette.cool},stroke:${palette.coolStroke},color:${palette.coolText},stroke-width:2px;`,
  `  linkStyle default stroke:${palette.edge},stroke-width:2px;`,
];

const html = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const nodeType = { actor: "Person", system: "Static origin", webclient: "Web client", "data-asset": "Data asset", service: "External system" };
const id = (value) => `n_${value.replaceAll("-", "_")}`;

function wrap(text, width) {
  const lines = [];
  for (const word of text.split(" ")) {
    if (!lines.length || lines.at(-1).length + 1 + word.length > width) lines.push(word);
    else lines[lines.length - 1] += ` ${word}`;
  }
  return lines.map(html).join("<br/>");
}

function diagram(lines) {
  return [`${fence}mermaid`, "---", `config: ${JSON.stringify(theme)}`, "---", "flowchart TD", ...lines, ...styles, fence].join("\n");
}

function indexBy(entries, key) {
  const index = new Map();
  for (const entry of entries) {
    if (index.has(entry[key])) throw new Error(`Duplicate diagram ID: ${entry[key]}`);
    index.set(entry[key], entry);
  }
  return index;
}

function lookup(index, key) {
  if (!index.has(key)) throw new Error(`Unknown diagram ID: ${key}`);
  return index.get(key);
}

function endpoints(relationship) {
  const { connects, interacts } = relationship["relationship-type"];
  if (connects) return [[connects.source.node, connects.destination.node]];
  return interacts.nodes.map((target) => [interacts.actor, target]);
}

export function renderDiagrams(model, targetExists) {
  const views = model.metadata["diagram-views"];
  const elements = indexBy([...model.nodes.map((node) => ({
    ...node,
    id: node["unique-id"],
    type: nodeType[node["node-type"]],
  })), ...views.flatMap((view) => view.elements ?? [])], "id");
  const relationships = indexBy(model.relationships, "unique-id");
  const shorts = new Map([
    ["pages", "GitHub Pages"], ["v2", "Static V2"], ["v1", "React V1"],
    ["browser-storage", "Browser storage"], ["aliases", "V2 aliases"],
  ]);

  const staticViews = views.map((view) => {
    const nodes = indexBy(view.nodes.map((key) => lookup(elements, key)), "id");
    const container = view.container && lookup(elements, view.container);
    const boundary = view.boundary ?? (container && { name: container.name, nodes: view.nodes });
    const boundaryIds = new Set(boundary ? boundary.nodes : []);
    for (const key of boundaryIds) lookup(nodes, key);
    const nodeLine = (node) => {
      const cls = node.metadata?.external ? "external" : node["node-type"] === "actor" ? "actor" : "core";
      return `  ${id(node.id)}["<b>${html(node.name)}</b><br/>[${html(node.type)}]<br/>${wrap(node.description, 29)}"]:::${cls}`;
    };
    const lines = [...nodes.values()].filter((node) => !boundaryIds.has(node.id)).map(nodeLine);
    if (boundary) {
      lines.push(`  subgraph scope["${html(boundary.name)}"]`, ...Array.from(boundaryIds, (key) => nodeLine(lookup(nodes, key))), "  end");
      lines.push(`  style scope fill:${palette.boundary},stroke:${palette.edge},color:${palette.ink},stroke-width:1.5px;`);
    }
    const links = [...(view.links ?? []), ...(view.relationships ?? []).flatMap((key) => endpoints(lookup(relationships, key)))];
    for (const [from, to] of links) {
      lookup(nodes, from);
      lookup(nodes, to);
      lines.push(`  ${id(from)} --> ${id(to)}`);
    }
    const sources = new Map();
    for (const node of nodes.values()) {
      if (!node.path) continue;
      if (!targetExists(node.path)) throw new Error(`Broken diagram source: ${node.path}`);
      sources.set(node.path, sources.has(node.path) ? "Page source" : node.name);
    }
    const sourceLinks = [...sources].map(([path, name]) => `[${name}](../../../${path})`).join(" · ");
    return [`### ${view.title}`, view.description, diagram(lines), ...(sourceLinks ? [`Source: ${sourceLinks}.`] : [])].join("\n\n");
  });

  const dynamics = model.flows.map((flow) => {
    const lines = [];
    for (const [i, step] of flow.transitions.entries()) {
      const pairs = endpoints(lookup(relationships, step["relationship-unique-id"]));
      if (pairs.length !== 1) throw new Error(`Ambiguous diagram transition: ${step["relationship-unique-id"]}`);
      const [from, to] = step.direction === "destination-to-source" ? pairs[0].toReversed() : pairs[0];
      const name = (key) => html(shorts.get(key) ?? lookup(elements, key).name);
      lines.push(`  s${i}["<b>${step["sequence-number"]}. ${name(from)} → ${name(to)}</b><br/>${wrap(step.description, 38)}"]:::core`);
      if (i > 0) lines.push(`  s${i - 1} --> s${i}`);
    }
    return [`### ${flow.name}`, `${flow.description} [Spec](../../../${flow["requirement-url"]})`, diagram(lines)].join("\n\n");
  });

  return {
    context: staticViews[0],
    buildingBlocks: staticViews.slice(1).join("\n\n"),
    runtime: dynamics.join("\n\n"),
  };
}

export function renderQualityTree() {
  return diagram([
    '  quality["Architectural quality goals"]:::core',
    '  discovery["Discovery and trust<br/>Learnability · evidence"]:::core',
    '  interaction["Inclusive interaction<br/>Accessibility · responsiveness"]:::core',
    '  delivery["Durable delivery<br/>Resilience · compatibility"]:::core',
    "  quality --> discovery",
    "  quality --> interaction",
    "  quality --> delivery",
  ]);
}

export function renderEntityDiagram(lines) {
  const config = {
    theme: "base",
    themeCSS: `.edgeLabel .labelBkg { background-color: ${palette.ink} !important; } .relationshipLabelBox { fill: ${palette.ink}; opacity: 1; }`,
    themeVariables: {
      ...theme.themeVariables,
      primaryColor: palette.ink,
      primaryTextColor: palette.parchment,
      primaryBorderColor: palette.edge,
      mainBkg: palette.ink,
      nodeBorder: palette.edge,
      nodeTextColor: palette.parchment,
      rowOdd: palette.earth,
      rowEven: palette.ink,
      tertiaryColor: palette.ink,
      edgeLabelBackground: palette.ink,
    },
  };
  return [`${fence}mermaid`, "---", `config: ${JSON.stringify(config)}`, "---", "erDiagram", "  direction LR", ...lines, fence].join("\n");
}
