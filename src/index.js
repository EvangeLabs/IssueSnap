#!/usr/bin/env node

import { exec } from "node:child_process";
import { platform } from "node:os";

import { collectEnvInfo } from "./collectors/env.js";
import { collectGitInfo } from "./collectors/git.js";
import { collectDepsInfo } from "./collectors/deps.js";
import { captureError } from "./collectors/error.js";
import { buildIssueUrl } from "./build-url.js";

async function main() {
  const args = process.argv.slice(2);
  const titleArg = args.join(" ") || null;

  const { errorLog, title } = await captureError(titleArg);

  const gitInfo = collectGitInfo();

  if (!gitInfo.repo) {
    console.error(
      "IssueSnap: Could not detect a GitHub repository.\n" +
        "  Make sure you're in a directory with a git remote pointing to GitHub."
    );
    process.exit(1);
  }

  console.log("Collecting environment info...");

  const [envInfo, depsInfo] = await Promise.all([
    collectEnvInfo(),
    Promise.resolve(collectDepsInfo()),
  ]);

  const url = buildIssueUrl({
    repo: gitInfo.repo,
    title: title || "Bug Report",
    envInfo,
    gitInfo,
    depsInfo,
    errorLog,
  });

  console.log(`Opening GitHub issue for ${gitInfo.repo.owner}/${gitInfo.repo.repo}...`);
  openInBrowser(url);

  console.log(`\nTitle:  ${title || "Bug Report"}`);
  console.log(`Branch: ${gitInfo.branch || "unknown"}`);
  console.log(`Commit: ${gitInfo.commit || "unknown"}`);
  console.log(`Repo:   ${gitInfo.repo.owner}/${gitInfo.repo.repo}`);
}

function openInBrowser(url) {
  const cmd =
    platform() === "win32"
      ? `start "" "${url}"`
      : platform() === "darwin"
        ? `open "${url}"`
        : `xdg-open "${url}"`;
  // Detached so the browser doesn't block our process from exiting
  exec(cmd, { shell: true, stdio: "ignore", detached: true }, (err) => {
    if (err) {
      console.error("Could not open browser automatically.");
      console.log(`Open this URL manually:\n${url}`);
    }
  });
}

main().catch((err) => {
  console.error("IssueSnap error:", err.message);
  process.exit(1);
});
