import { readFile, writeFile, mkdir } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_OUT = join(ROOT, "..", "beortho-audio");
const LOCALES = {
  en: {
    voice: "sEvGe9OwdHzYMnAxOHZM",
    model: "eleven_multilingual_v2",
    format: "mp3_44100_128",
    chunk: 9000,
  },
  sk: {
    voice: "SAzAWOhLwXabwCCVMuBY",
    model: "eleven_v3",
    format: "mp3_44100_192",
    chunk: 3000,
  },
};
const API = "https://api.elevenlabs.io/v1";

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const outDir = option("out", undefined);
const settings = (locale) => {
  const base = LOCALES[locale] ?? LOCALES.en;
  return {
    ...base,
    voice: option("voice", base.voice),
    model: option("model", base.model),
  };
};

const SLOVAK_ORDINALS = {
  list: ["Prvý", "Druhý", "Tretí"],
  kniha: ["Prvá", "Druhá", "Tretia"],
};
const SLOVAK_BOOKS = {
  Korinťanom: "list",
  Tesaloničanom: "list",
  Timotejovi: "list",
  Petra: "list",
  Jána: "list",
  Kráľov: "kniha",
  Samuelova: "kniha",
  Mojžišova: "kniha",
  Kroník: "kniha",
};

function speakSlovak(text) {
  const books = Object.keys(SLOVAK_BOOKS).join("|");
  return text
    .replace(new RegExp(`\\b([1-3])\\. (${books})\\b`, "g"), (_, n, book) => {
      const kind = SLOVAK_BOOKS[book];
      return `${SLOVAK_ORDINALS[kind][n - 1]} ${kind} ${book}`;
    })
    .replace(
      /(?<![\d,])(\d+),(\d+)(?:[–-](\d+))?(?!,\d|\d|\s?%)/g,
      (_, chapter, verse, end) =>
        end
          ? `${chapter}, verše ${verse} až ${end}`
          : `${chapter}, verš ${verse}`,
    )
    .replace(/(?<=\d)[–-](?=\d)/g, " až ")
    .replace(/\bverš (\d+) a (\d+)/g, "verše $1 a $2");
}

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

function narration(locale, title, body) {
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
  const spoken = `${heading}\n\n${text}`;
  return locale === "sk" ? speakSlovak(spoken) : spoken;
}

function chunks(text, size) {
  if (text.length <= size) return [text];
  const parts = [];
  let current = "";
  for (const paragraph of text.split("\n\n")) {
    if (current && current.length + paragraph.length + 2 > size) {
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
    text: narration(locale, data.title, body),
  };
}

async function synthesize(key, { voice, model, format }, parts) {
  const audio = [];
  const requestIds = [];
  for (const [i, text] of parts.entries()) {
    const response = await api(
      key,
      `/text-to-speech/${voice}?output_format=${format}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          model_id: model,
          ...(model === "eleven_v3"
            ? {}
            : {
                previous_request_ids: requestIds.slice(-3),
                ...(i < parts.length - 1
                  ? { next_text: parts[i + 1].slice(0, 500) }
                  : {}),
              }),
        }),
      },
    );
    const requestId = response.headers.get("request-id");
    if (requestId) requestIds.push(requestId);
    audio.push(Buffer.from(await response.arrayBuffer()));
  }
  return audio.length === 1
    ? audio[0]
    : joinParts(
        Buffer.concat(
          audio.map((part, i) => (i === 0 ? part : bareFrames(part))),
        ),
      );
}

const BITRATES = [
  0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320,
];
const SAMPLE_RATES = [44100, 48000, 32000];

function frameLength(buffer, offset) {
  if (offset + 4 > buffer.length) return 0;
  const header = buffer.readUInt32BE(offset);
  if (header >>> 21 !== 0x7ff) return 0;
  const bitrate = BITRATES[(header >>> 12) & 15];
  const rate = SAMPLE_RATES[(header >>> 10) & 3];
  if (!bitrate || !rate) return 0;
  return Math.floor((144000 * bitrate) / rate) + ((header >>> 9) & 1);
}

function bareFrames(part) {
  let start = 0;
  if (part.subarray(0, 3).toString("latin1") === "ID3") {
    start = 10 + ((part[6] << 21) | (part[7] << 14) | (part[8] << 7) | part[9]);
  }
  const first = frameLength(part, start);
  const frame = part.subarray(start, start + first).toString("latin1");
  if (first && (frame.includes("Info") || frame.includes("Xing"))) {
    start += first;
  }
  return part.subarray(start);
}

function joinParts(joined) {
  const folder = mkdtempSync(join(tmpdir(), "narrate-"));
  const input = join(folder, "parts.mp3");
  const output = join(folder, "joined.mp3");
  try {
    writeFileSync(input, joined);
    execFileSync("ffmpeg", [
      "-v",
      "error",
      "-i",
      input,
      "-map",
      "0:a",
      "-c",
      "copy",
      "-map_metadata",
      "-1",
      "-write_xing",
      "1",
      output,
    ]);
    return readFileSync(output);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

const key = await apiKey();

if (flag("check")) {
  for (const locale of Object.keys(LOCALES)) {
    const id = settings(locale).voice;
    const voice = await api(key, `/voices/${id}`)
      .then((response) => response.json())
      .catch(() => ({ name: id, category: "voice library" }));
    console.log(`${locale} voice: ${voice.name} (${voice.category})`);
  }
  console.log("credits:", await credits(key));
  process.exit(0);
}

const ids = args.filter(
  (a, i) =>
    !a.startsWith("--") &&
    !["--model", "--out", "--voice"].includes(args[i - 1]),
);
if (ids.length === 0) {
  console.error(
    "usage: node scripts/narrate.mjs [--check] [--dry] [--model id] [--voice id] [--out folder] en/slug ...",
  );
  process.exit(1);
}

for (const id of ids) {
  const { locale, file, text } = await article(id);
  const parts = chunks(text, settings(locale).chunk);
  console.log(`${id}: ${text.length} characters, ${parts.length} request(s)`);
  if (flag("dry")) {
    console.log(text);
    continue;
  }
  const before = await credits(key);
  const audio = await synthesize(key, settings(locale), parts);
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
