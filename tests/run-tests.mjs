import { spawnSync } from "node:child_process";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const testsDirectory = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(testsDirectory);
const files = (await readdir(testsDirectory)).sort();
const unitFiles = files.filter(file => file.endsWith(".test.mjs"));
const browserFiles = files.filter(file => file.endsWith("-browser-check.mjs"));

function run(label, args) {
  console.log(`\n=== ${label} ===`);
  const result = spawnSync(process.execPath, args, { cwd: root, stdio: "inherit" });
  return result.status === 0;
}

const failures = [];
if (!run("单元测试", ["--test", ...unitFiles.map(file => path.join("tests", file))])) failures.push("单元测试");
for (const file of browserFiles) {
  if (!run(file, [path.join("tests", file)])) failures.push(file);
}

if (failures.length) {
  console.error(`\n失败：${failures.join("、")}`);
  process.exitCode = 1;
} else {
  console.log(`\n全部通过：${unitFiles.length} 个单元测试文件，${browserFiles.length} 个浏览器套件。`);
}
