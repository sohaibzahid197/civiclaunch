// One place for every site's identity and origin. TARGET=prod switches to HTTPS hosts.
export const TARGET = process.env.TARGET === "prod" ? "prod" : "local";
export const SKILL_DIR = new URL("../research/sources/agentic-web/skills/agentify-website/", import.meta.url).pathname;
const PROD = name => `https://${name}.pages.dev`;
export const SITES = {
  planner:   { dir: "apps/planner",   network: "civiclaunch_planner",     front: "launch_planner", local: "http://127.0.0.1:8090", prod: PROD("civiclaunch"), pages: "civiclaunch" },
  zoning:    { dir: "apps/zoning",    network: "nyc_zoning_cafe_desk",    front: "zoning_desk",    local: "http://localhost:8091", prod: PROD("civiclaunch-zoning"), pages: "civiclaunch-zoning", id: "DCP",   color: "#3f5f2a", label: "Zoning desk" },
  buildings: { dir: "apps/buildings", network: "nyc_buildings_cafe_desk", front: "buildings_desk", local: "http://[::1]:8092",     prod: PROD("civiclaunch-buildings"), pages: "civiclaunch-buildings", id: "DOB",   color: "#5a3e1b", label: "Buildings desk" },
  fire:      { dir: "apps/fire",      network: "nyc_fire_cafe_desk",      front: "fire_desk",      local: "http://127.0.0.1:8093", prod: PROD("civiclaunch-fire"), pages: "civiclaunch-fire", id: "FDNY",  color: "#8a1c1c", label: "Fire safety desk" },
  health:    { dir: "apps/health",    network: "nyc_health_cafe_desk",    front: "health_desk",    local: "http://localhost:8094", prod: PROD("civiclaunch-health"), pages: "civiclaunch-health", id: "DOHMH", color: "#14536b", label: "Food safety desk" },
};
export const origin = key => SITES[key][TARGET];
export const networkUrl = key => `${origin(key)}/${SITES[key].network}`;
export const AUTHORITIES = ["zoning", "buildings", "fire", "health"];

export function headers(network) {
  const cors = p => `${p}\n  Access-Control-Allow-Origin: *\n`;
  return [cors("/agent-manifest.json"), cors(`/${network}.network.json`), cors("/links.json"), cors("/agent-mcp.json"), cors("/.well-known/nsdeploy.json"), cors("/.well-known/nsdeploy-agent.json"),
    "/runtime/sandbox-worker.js\n  Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'\n",
    "/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n"].join("\n");
}
