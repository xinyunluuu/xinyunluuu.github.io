import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const source = resolve("site");
const destination = resolve("dist");

if (!existsSync(source)) {
  throw new Error("Missing site directory.");
}

rmSync(destination, { recursive: true, force: true });
mkdirSync(destination, { recursive: true });
cpSync(source, destination, { recursive: true });

console.log("Static site built in dist/.");
