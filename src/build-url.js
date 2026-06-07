// Builds a prefilled GitHub issue URL with collected debugging info

export function buildIssueUrl({ repo, title, envInfo, gitInfo, depsInfo, errorLog }) {
  const { owner, repo: repoName } = repo;

  const body = buildBody({ envInfo, gitInfo, depsInfo, errorLog });
  const encodedTitle = encodeURIComponent(title);
  const encodedBody = encodeURIComponent(body);

  return `https://github.com/${owner}/${repoName}/issues/new?title=${encodedTitle}&body=${encodedBody}`;
}

function buildBody({ envInfo, gitInfo, depsInfo, errorLog }) {
  const sections = [];

  sections.push("## Description");
  sections.push("<!-- Describe the bug or issue here -->\n");

  if (errorLog) {
    sections.push("## Error Log");
    sections.push("```");
    sections.push(errorLog);
    sections.push("```\n");
  }

  if (gitInfo.branch || gitInfo.commit) {
    sections.push("## Git Context");
    if (gitInfo.branch) sections.push(`- Branch: \`${gitInfo.branch}\``);
    if (gitInfo.commit) sections.push(`- Commit: \`${gitInfo.commit}\``);
    sections.push("");
  }

  sections.push("## Environment");
  sections.push(envInfo);

  if (depsInfo) {
    sections.push("");
    sections.push(depsInfo);
  }

  return sections.join("\n");
}
