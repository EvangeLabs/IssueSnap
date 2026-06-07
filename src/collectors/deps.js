import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export function collectDepsInfo() {
  const pkgPath = resolve("package.json");
  let pkg;
  try {
    pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
  } catch {
    return null;
  }

  const sections = ["dependencies", "devDependencies", "peerDependencies"];
  const result = {};

  for (const section of sections) {
    const deps = pkg[section];
    if (deps && typeof deps === "object" && Object.keys(deps).length > 0) {
      result[section] = deps;
    }
  }

  if (Object.keys(result).length === 0) return null;

  let md = "";
  for (const [section, deps] of Object.entries(result)) {
    const label =
      section === "dependencies"
        ? "Dependencies"
        : section === "devDependencies"
          ? "Dev Dependencies"
          : "Peer Dependencies";
    md += `## ${label}\n`;
    for (const [name, version] of Object.entries(deps)) {
      md += `- ${name}: ${version}\n`;
    }
    md += "\n";
  }
  return md.trim();
}
