import fs from "node:fs";
import path from "node:path";

const expected = [
  { name: "playcanvas", license: "MIT" },
  { name: "@playcanvas/supersplat-viewer", license: "MIT" },
  { name: "@playcanvas/splat-transform", license: "MIT" },
];

const root = process.cwd();
let failed = false;

for (const dependency of expected) {
  const packagePath = path.join(root, "node_modules", ...dependency.name.split("/"), "package.json");

  if (!fs.existsSync(packagePath)) {
    console.error(`Missing installed package: ${dependency.name}`);
    failed = true;
    continue;
  }

  const data = JSON.parse(fs.readFileSync(packagePath, "utf8"));
  const actual = data.license ?? "UNKNOWN";

  if (actual !== dependency.license) {
    console.error(`${dependency.name}: expected ${dependency.license}, found ${actual}`);
    failed = true;
  } else {
    console.log(`${dependency.name}: ${actual}`);
  }
}

if (failed) {
  process.exit(1);
}
