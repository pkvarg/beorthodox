import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const DIRECTORY = "src/content/articles/sk";
const SINGLE_LETTER = /(^|[\s(„“"])([AaIiKkOoSsUuVvZz]) (?=\S)/gm;
const ORDINAL = /([ \t\u00a0(])(\d+\.) (?=\S)/g;
const LIST_MARKER = /^([ \t]*\d+\.)\u00a0/gm;
const PERCENT = /(\d) %/g;

const files = (await readdir(DIRECTORY)).filter((name) => name.endsWith(".md"));

for (const name of files) {
  const path = join(DIRECTORY, name);
  const source = await readFile(path, "utf8");
  const typeset = source
    .replace(SINGLE_LETTER, "$1$2\u00a0")
    .replace(ORDINAL, "$1$2\u00a0")
    .replace(LIST_MARKER, "$1 ")
    .replace(PERCENT, "$1\u00a0%");
  if (typeset !== source) {
    await writeFile(path, typeset);
    console.log(`typeset ${path}`);
  }
}
