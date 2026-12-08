// 用法：npm run render                 → 輸出全部劇本
//       npm run render -- worm-feast    → 只輸出指定劇本（可多個）
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const run = (cmd, args) => spawnSync(cmd, args, { stdio: "inherit", shell: process.platform === "win32" });
if (run("node", ["scripts/build.mjs"]).status !== 0) process.exit(1);

const all = JSON.parse(readFileSync("src/generated/stories.json", "utf8")).map((s) => s.id);
const ids = process.argv.slice(2).length ? process.argv.slice(2) : all;
for (const id of ids) {
  if (!all.includes(id)) {
    console.error(`✗ 找不到劇本「${id}」，現有：${all.join("、")}`);
    process.exit(1);
  }
  console.log(`\n▶ 輸出 ${id} → out/${id}.mp4`);
  if (run("npx", ["remotion", "render", "src/index.ts", id, `out/${id}.mp4`]).status !== 0) process.exit(1);
}
