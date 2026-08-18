const fs = require("fs");
const path = require("path");

const projectRoot = process.cwd();
const targets = [
  path.join(projectRoot, ".next", "dev"),
  path.join(projectRoot, ".next", "types"),
];

for (const target of targets) {
  try {
    fs.rmSync(target, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  } catch {
    // Ignore locked files when dev server is running
  }
}
