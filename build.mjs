// Rigenera app.js dai file in src/ (in ordine di nome). Uso: node build.mjs
import { readdirSync, readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
const files = readdirSync("src").filter((f) => f.endsWith(".js")).sort();
const tmp = ".build-app.tmp.js";
writeFileSync(tmp, files.map((f) => readFileSync("src/" + f, "utf8")).join("\n"));
const out = execFileSync("npx", ["--yes", "esbuild@0.25", tmp, "--minify", "--target=es2020"], { encoding: "utf8", maxBuffer: 1 << 26 });
writeFileSync(process.argv[2] || "app.js", out);
unlinkSync(tmp);
console.log(`app.js rigenerato da ${files.length} file di src/ (${out.length} caratteri)`);
