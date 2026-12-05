/** Repositorios abiertos que se ofrecen en el buscador (solo nombre, sin descripción). */
export const DESIGN_REPOS = [
  { name: "Shadcn (ui)", url: "https://github.com/shadcn-ui/ui" },
  { name: "MUI (Material UI)", url: "https://github.com/mui/material-ui" },
  { name: "Radix (Primitives)", url: "https://github.com/radix-ui/primitives" },
  { name: "Chakra (Chakra UI)", url: "https://github.com/chakra-ui/chakra-ui" },
  { name: "Facebook (Astryx)", url: "https://github.com/facebook/astryx" },
  { name: "Alibaba (Ant Design)", url: "https://github.com/ant-design/ant-design" },
  { name: "IBM (Carbon)", url: "https://github.com/carbon-design-system/carbon" },
  { name: "Microsoft (Fluent UI)", url: "https://github.com/microsoft/fluentui" },
  { name: "Palantir (Blueprint)", url: "https://github.com/palantir/blueprint" },
  { name: "Segment (Evergreen)", url: "https://github.com/segmentio/evergreen" },
  { name: "Semantic Org (Semantic UI)", url: "https://github.com/Semantic-Org/Semantic-UI" },
  { name: "GitHub (Primer)", url: "https://github.com/primer/react" },
  { name: "JetBrains (Ring UI)", url: "https://github.com/JetBrains/ring-ui" },
  { name: "Uber (Base Web)", url: "https://github.com/uber/baseweb" },
  { name: "HPE (Grommet)", url: "https://github.com/grommet/grommet" },
  { name: "Elastic (EUI)", url: "https://github.com/elastic/eui" },
  { name: "Adobe (Spectrum)", url: "https://github.com/adobe/spectrum-web-components" },
  { name: "ING (Lion)", url: "https://github.com/ing-bank/lion" },
  { name: "Microsoft (FAST)", url: "https://github.com/microsoft/fast" },
  { name: "Twilio (Paste)", url: "https://github.com/twilio-labs/paste" },
  { name: "Kiwi.com (Orbit)", url: "https://github.com/kiwicom/orbit" },
  { name: "Pinterest (Gestalt)", url: "https://github.com/pinterest/gestalt" },
  { name: "Shopify (Polaris)", url: "https://github.com/Shopify/polaris" },
  { name: "Zendesk (Garden)", url: "https://github.com/zendeskgarden/react-components" },
  { name: "Workday (Canvas)", url: "https://github.com/Workday/canvas-kit" },
];

export const DEFAULT_SAVED_REPOS = [
  { name: "Marta Conde (CMD Formación)", url: "https://github.com/MartaCondeDesign/CMD-Formacion.git", requiresToken: true },
  { name: "Marta Conde (Code Repo)", url: "https://github.com/MartaCondeDesign/Code-Repo.git", requiresToken: false },
];

export const MAX_RECENT_SEARCHES = 4;
export const MAX_TREE_RESULTS = 100;
export const TREE_COLLAPSE_THRESHOLD = 150;
export const MAX_CATEGORY_NODES = 200;

export const STORAGE_KEYS = {
  token: "git-token",
  recent: "recent-searches",
  saved: "saved-repos",
  reading: "repo-reading-options",
  lang: "repo-lang",
  layout: "repo-panels-layout",
  tourSeen: "repo-tour-seen",
};

/** Repos privados conocidos o cuya URL lo indica. */
export function requiresToken(url = "") {
  const norm = url.toLowerCase();
  return norm.includes("cmd-formacion") || norm.includes("cmd_formacion") || norm.includes("private");
}

/** owner/repo a partir de cualquier URL de GitHub; null si no se reconoce. */
export function parseGithubRepo(url = "") {
  const match = /github\.com[/:]([^/\s]+)\/([^/\s#?]+?)(?:\.git)?(?:[/#?]|$)/i.exec(url.trim());
  return match ? { owner: match[1], repo: match[2] } : null;
}

export function repoDisplayName(url = "") {
  const parsed = parseGithubRepo(url);
  return parsed ? `${parsed.owner}/${parsed.repo}` : url;
}
