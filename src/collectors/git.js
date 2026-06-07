import { execSync } from "node:child_process";

function run(cmd) {
  try {
    return execSync(cmd, { encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] }).trim();
  } catch {
    return null;
  }
}

export function collectGitInfo() {
  const branch = run("git rev-parse --abbrev-ref HEAD");
  const commit = run("git rev-parse --short HEAD");
  const remote = run("git config --get remote.origin.url");

  return {
    branch,
    commit,
    remote,
    repo: parseGitHubRepo(remote),
  };
}

function parseGitHubRepo(remote) {
  if (!remote) return null;
  const match = remote.match(/github\.com[:/](.+?)(?:\.git)?$/i);
  if (!match) return null;

  const parts = match[1].split("/");
  if (parts.length >= 2) {
    return { owner: parts[0], repo: parts[1] };
  }
  return null;
}
