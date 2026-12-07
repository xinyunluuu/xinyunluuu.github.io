import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { extname, resolve } from "node:path";

const source = resolve("site");
const destination = resolve("dist");

if (!existsSync(source)) {
  throw new Error("Missing site directory.");
}

rmSync(destination, { recursive: true, force: true });
mkdirSync(destination, { recursive: true });
cpSync(source, destination, { recursive: true });

const homepagePath = resolve(destination, "index.html");
let homepage = readFileSync(homepagePath, "utf8");
for (const [filename, attribute] of [["styles.css", "href"], ["script.js", "src"]]) {
  const asset = readFileSync(resolve(destination, filename));
  const digest = createHash("sha256").update(asset).digest("hex").slice(0, 12);
  const extension = extname(filename);
  const hashedName = `${filename.slice(0, -extension.length)}.${digest}${extension}`;
  writeFileSync(resolve(destination, hashedName), asset);
  homepage = homepage.replace(`${attribute}="${filename}"`, `${attribute}="${hashedName}"`);
}
writeFileSync(homepagePath, homepage);

console.log("Static site built in dist/.");
