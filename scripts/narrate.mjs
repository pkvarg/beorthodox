import { readFile, writeFile, mkdir } from "node:fs/promises";
import { homedir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_OUT = join(ROOT, "..", "beortho-audio");
const VOICE_ID = "sEvGe9OwdHzYMnAxOHZM";
const API = "https://api.elevenlabs.io/v1";
const CHUNK = 9000;

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const model = option("model", "eleven_multilingual_v2");
const outDir = option("out", undefined);

async function apiKey() {
  const env = await readFile(
    join(homedir(), ".config/beortho/elevenlabs.env"),
    "utf8",
  );
  const match = env.match(/^ELEVENLABS_API_KEY=(.+)$/m);
  if (!match) throw new Error("ELEVENLABS_API_KEY missing in env file");
  return match[1].trim().replace(/^['"]|['"]$/g, "");
}

async function api(key, path, init = {}) {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: { "xi-api-key": key, ...(init.headers ?? {}) },
  });
  if (!response.ok) {
    throw new Error(
      `${init.method ?? "GET"} ${path} → ${response.status} ${await response.text()}`,
    );
  }
  return response;
}

async function credits(key) {
  const sub = await (await api(key, "/user/subscription")).json();
  return {
    used: sub.character_count,
    limit: sub.character_limit,
    tier: sub.tier,
  };
}

function frontmatter(source) {
  const [, head, body] = source.split(/^---$/m);
  const data = {};
  for (const line of head.trim().split("\n")) {
    const [k, ...v] = line.split(":");
    data[k.trim()] = v
      .join(":")
      .trim()
      .replace(/^"(.*)"$/, "$1");
  }
  return { data, body };
}

function narration(title, body) {
  const text = body
    .split(/\n## (Sources|Zdroje)\n/)[0]
    .replace(/\u00a0/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(^|\s)_([^_]+)_/g, "$1$2")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/^#{2,}\s+(.+)$/gm, (_, h) => (/[.?!:]$/.test(h) ? h : `${h}.`))
    .replace(/^\s*(?:-|\d+\.)\s+/gm, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  const heading = /[.?!]$/.test(title) ? title : `${title}.`;
  return `${heading}\n\n${text}`;
}

function chunks(text) {
  if (text.length <= CHUNK) return [text];
  const parts = [];
  let current = "";
  for (const paragraph of text.split("\n\n")) {
    if (current && current.length + paragraph.length + 2 > CHUNK) {
      parts.push(current);
      current = paragraph;
    } else {
      current = current ? `${current}\n\n${paragraph}` : paragraph;
    }
  }
  if (current) parts.push(current);
  return parts;
}

async function article(id) {
  const [locale, slug] = id.split("/");
  const source = await readFile(
    join(ROOT, "src/content/articles", locale, `${slug}.md`),
    "utf8",
  );
  const { data, body } = frontmatter(source);
  return {
    locale,
    file: data.audioFile ?? `${slug}.mp3`,
    text: narration(data.title, body),
  };
}

async function synthesize(key, parts) {
  const audio = [];
  const requestIds = [];
  for (const [i, text] of parts.entries()) {
    const response = await api(
      key,
      `/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          model_id: model,
          previous_request_ids: requestIds.slice(-3),
          ...(i < parts.length - 1
            ? { next_text: parts[i + 1].slice(0, 500) }
            : {}),
        }),
      },
    );
    const requestId = response.headers.get("request-id");
    if (requestId) requestIds.push(requestId);
    audio.push(Buffer.from(await response.arrayBuffer()));
  }
  return Buffer.concat(audio);
}

const key = await apiKey();

if (flag("check")) {
  const voice = await (await api(key, `/voices/${VOICE_ID}`)).json();
  console.log(`voice: ${voice.name} (${voice.category})`);
  console.log("credits:", await credits(key));
  process.exit(0);
}

const ids = args.filter(
  (a, i) => !a.startsWith("--") && !["--model", "--out"].includes(args[i - 1]),
);
if (ids.length === 0) {
  console.error(
    "usage: node scripts/narrate.mjs [--check] [--dry] [--model id] [--out folder] en/slug ...",
  );
  process.exit(1);
}

for (const id of ids) {
  const { locale, file, text } = await article(id);
  const parts = chunks(text);
  console.log(`${id}: ${text.length} characters, ${parts.length} request(s)`);
  if (flag("dry")) {
    console.log(text);
    continue;
  }
  const before = await credits(key);
  const audio = await synthesize(key, parts);
  const target = outDir ? join(outDir, file) : join(DEFAULT_OUT, locale, file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, audio);
  let after = await credits(key);
  for (let i = 0; i < 15 && after.used === before.used; i++) {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    after = await credits(key);
  }
  const used = after.used - before.used;
  console.log(
    `  saved ${target} (${(audio.length / 1e6).toFixed(1)} MB), credits used ${used} (${(used / text.length).toFixed(2)} per character), ${after.limit - after.used} left`,
  );
}
