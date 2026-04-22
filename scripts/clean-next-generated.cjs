const fs = require("fs");
const path = require("path");

const projectRoot = process.cwd();
const targets = [
  path.join(projectRoot, ".next", "dev"),
  path.join(projectRoot, ".next", "types"),
];

for (const target of targets) {
  fs.rmSync(target, { recursive: true, force: true });
}
