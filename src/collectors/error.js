export async function captureError(titleArg) {
  let errorLog = "";
  let title = titleArg || "Bug Report";

  errorLog = await readStdinIfPiped();

  if (errorLog && !titleArg) {
    const firstLine = errorLog.split("\n")[0].trim();
    if (firstLine) {
      title = firstLine.length > 120 ? firstLine.slice(0, 117) + "..." : firstLine;
    }
  }

  return { errorLog, title };
}

function readStdinIfPiped() {
  if (process.stdin.isTTY === true) return "";

  return new Promise((resolve) => {
    const chunks = [];
    const timer = setTimeout(() => {
      process.stdin.pause();
      resolve(chunks.join("").trim());
    }, 150);

    process.stdin.on("data", (chunk) => {
      clearTimeout(timer);
      chunks.push(chunk);
    });

    process.stdin.on("end", () => {
      clearTimeout(timer);
      resolve(chunks.join("").trim());
    });
  });
}
