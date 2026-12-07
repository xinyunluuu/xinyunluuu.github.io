import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const source = resolve("site");
const destination = resolve("dist");

if (!existsSync(source)) {
  throw new Error("Missing site directory.");
}

rmSync(destination, { recursive: true, force: true });
mkdirSync(destination, { recursive: true });
cpSync(source, destination, { recursive: true });

const stylesheet = readFileSync(resolve(destination, "styles.css"));
const stylesheetHash = createHash("sha256").update(stylesheet).digest("hex").slice(0, 12);
const stylesheetName = `styles.${stylesheetHash}.css`;
writeFileSync(resolve(destination, stylesheetName), stylesheet);

const homepagePath = resolve(destination, "index.html");
const homepage = readFileSync(homepagePath, "utf8");
writeFileSync(homepagePath, homepage.replace('href="styles.css"', `href="${stylesheetName}"`));

console.log("Static site built in dist/.");
