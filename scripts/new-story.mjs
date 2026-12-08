// 用法：npm run new -- my-story   → 從範本建立 stories/my-story.yaml
import { copyFileSync, existsSync } from "node:fs";

const name = process.argv[2];
if (!name || !/^[A-Za-z0-9-]+$/.test(name)) {
  console.error("請給劇本名稱（英文、數字、-），例如：npm run new -- my-story");
  process.exit(1);
}
const dest = `stories/${name}.yaml`;
if (existsSync(dest)) {
  console.error(`${dest} 已經存在`);
  process.exit(1);
}
copyFileSync("stories/_template.yaml", dest);
console.log(`已建立 ${dest}，編輯後執行：npm run render -- ${name}`);
