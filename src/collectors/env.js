import envinfo from "envinfo";

export async function collectEnvInfo() {
  const data = await envinfo.run(
    {
      System: ["OS", "CPU", "Memory", "Shell"],
      Binaries: ["Node", "npm", "Yarn", "pnpm"],
      Utilities: ["Git"],
      Languages: ["Python", "Go", "Rust"],
      IDEs: ["VSCode"],
    },
    { markdown: true, showNotFound: false }
  );
  return data.trim();
}
