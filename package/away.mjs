// packages/cli/src/away/away.ts
import { accessSync, appendFileSync as appendFileSync2, constants, existsSync as existsSync3, fstatSync, lstatSync, statSync as statSync2 } from "node:fs";
import { delimiter, join as join3 } from "node:path";

// packages/cli/src/away/book.ts
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { availableParallelism, homedir, loadavg } from "node:os";
import { dirname, join, relative } from "node:path";

// packages/contract/src/brand.ts
var brand = {
  name: "Roomier",
  says: "Computers for AI agents",
  /** The command people type, and the package it comes in. */
  cli: "roomier",
  host: "roomier.dev",
  site: "https://roomier.dev",
  mail: "hello@roomier.dev",
  /** Where what we give away lies in the open: the check for pull requests, the skill and the texts (packages/cli/release.ts). The name of ours alone belongs to somebody else there since 2013. */
  github: "Meridian-15/roomier",
  company: "Meridian 15 Ltd.",
  place: "Calgary, Canada",
  /** Where a computer keeps its own settings, in the home folder. */
  folder: ".roomier",
  /** Keys begin with it (roomier_sk_…), our own headers too (roomier-workspace), and an agent knows the tools by it. */
  short: "roomier"
};

// packages/cli/src/away/book.ts
var S = brand.short.toUpperCase();
var home = () => process.env[`${S}_HOME`] || join(homedir(), brand.folder);
var at = (...p) => join(home(), "away", ...p);
var DAY = 24 * 36e5;
var WEEK = 7 * DAY;
function whose(cwd) {
  for (let up = cwd; ; up = dirname(up)) {
    const git = join(up, ".git"), s = statSync(git, { throwIfNoEntry: false });
    if (s) {
      const main2 = s.isFile() ? /^gitdir: (.+)[\\/]\.git[\\/]worktrees[\\/][^\\/]+\s*$/.exec(readFileSync(git, "utf8"))?.[1] : up;
      return main2 ? join(main2, relative(up, cwd)) : cwd;
    }
    if (up === dirname(up)) return cwd;
  }
}
var nameOf = (cwd, line) => createHash("sha256").update(JSON.stringify([whose(cwd), line])).digest("hex").slice(0, 24);
var json = (path) => {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return void 0;
  }
};
function put(path, data) {
  try {
    mkdirSync(join(path, ".."), { recursive: true, mode: 448 });
    const next = `${path}.${process.pid}`;
    writeFileSync(next, JSON.stringify(data), { mode: 384 });
    renameSync(next, path);
  } catch {
  }
}
function open(cwd, line) {
  return { here: [], seen: 0, proofs: {}, reds: 0, misses: 0, ...json(at("book", `${nameOf(cwd, line)}.json`)), line, cwd };
}
function learn(cwd, line, how) {
  const b = open(cwd, line);
  how(b);
  b.seen = Date.now();
  put(at("book", `${nameOf(cwd, line)}.json`), b);
  return b;
}
function ran(cwd, line, seconds) {
  return learn(cwd, line, (b) => {
    b.here = [...b.here, Math.round(seconds * 100) / 100].slice(-5);
  });
}
var usually = (b) => {
  const s = [...b.here].sort((x, y) => x - y);
  return s.length ? s[s.length - 1 >> 1] : 0;
};
var madeAt = (root) => at("made", `${createHash("sha256").update(root).digest("hex").slice(0, 24)}.json`);
var made = (root) => json(madeAt(root)) ?? [];
function makes(root, paths) {
  const had = made(root), fresh = paths.filter((p) => !had.includes(p));
  if (fresh.length) put(madeAt(root), [...had, ...fresh].slice(-2e4));
}
var ways = () => ({ heavy: 10, ...json(at("ways.json")) });
var alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === "EPERM";
  }
};
function mark(folder, name = String(process.pid)) {
  const path = at(folder, name);
  try {
    mkdirSync(at(folder), { recursive: true, mode: 448 });
    writeFileSync(path, String(process.pid));
  } catch {
  }
  return () => rmSync(path, { force: true });
}
function marks(folder) {
  try {
    return readdirSync(at(folder)).filter((f) => {
      const pid = Number(readFileSync(at(folder, f), "utf8"));
      if (pid && alive(pid)) return pid !== process.pid;
      rmSync(at(folder, f), { force: true });
      return false;
    });
  } catch {
    return [];
  }
}
var isBusy = (w = ways()) => w.busy ?? (loadavg()[0] / availableParallelism() > 0.6 || marks("running").length > 0);
var dayOf = (t) => new Date(t - new Date(t).getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
function did(d) {
  try {
    mkdirSync(at("days"), { recursive: true, mode: 448 });
    appendFileSync(at("days", `${dayOf(Date.now())}.jsonl`), JSON.stringify({ t: Date.now(), ...d }) + "\n", { mode: 384 });
  } catch {
  }
}
var isOff = () => existsSync(at("off"));

// packages/cli/src/away/kind.ts
import { existsSync as existsSync2, readFileSync as readFileSync2, realpathSync } from "node:fs";
import { dirname as dirname2, join as join2, relative as relative2 } from "node:path";
var LASTS = /(^|[\s;&|])(--?watch(-?all|-path)?(?!=false)|-w|--ui|--inspect(-brk|-wait)?|--debug|--serve|--open|--interactive|-i)(=|\s|$)|\b(nodemon|webpack-dev-server|storybook dev|start-storybook|browser-sync|live-server|http-server|json-server|concurrently)\b|\b(tsx|node|tsc|jest|vitest|playwright|cypress) (watch|open|dev)\b|\b(next|astro|vite|nuxt|remix|svelte-kit|gatsby|expo|wrangler|vercel|netlify|turbo|ng|parcel|rollup|tsup|react-scripts|vue-cli-service|eleventy) (dev|start|serve|preview|develop|deploy|publish|login|run dev)\b|\b(vite|serve)\s*($|--?(port|host|p)\b|[;&|])|--serve\b/;
var LONG = /\b(npm|pnpm|yarn|bun|turbo|nx|lerna|wireit)\b[^;&|]*\s(dev|start|serve|watch|preview|storybook)(\s|:|$)/;
var OUTSIDE = /\b(deploy|publish|release|login|logout|upload|migrate|seed|provision)\b|(^|[\s;&|])(docker|podman|kubectl|helm|terraform|pulumi|aws|gcloud|az|gh|ssh|scp|rsync|curl|wget|psql|mysql|mongo|redis-cli|open|osascript|xcodebuild|xcrun|pod|fastlane|brew|sudo|electron|electron-builder|adb|stripe|supabase|firebase|heroku|fly|flyctl|doppler|op|dotenvx?|env-cmd)(\s|$)|\bprisma (migrate|db|studio)\b|\bgit (push|commit|tag|add|reset|checkout|merge|stash|pull|fetch|clean)\b/;
var INSTALLS = /\b(npm|pnpm|yarn|bun) (i|ci|install|add|remove|rm|un|uninstall|up|update|upgrade|link|dedupe|rebuild|version|dlx|create|init|patch)\b|\bnpx (-y|--yes|-p|--package)\b|\bplaywright install\b|\bhusky\b/;
var UPDATES = /(^|\s)(-u|--update(-?snapshots?)?|--updateSnapshot|--test-update-snapshots|--fix)(=|\s|$)/;
var ELSEWHERE = /(^|[\s='"])(~\/|\$HOME\b|\.\.\/\.\.\/\.\.\/|\/(Users|home|tmp|private|var|etc|dev|Volumes)\/)/;
var no = { goes: false };
var scriptsOf = (dir) => {
  try {
    return JSON.parse(readFileSync2(join2(dir, "package.json"), "utf8")).scripts ?? {};
  } catch {
    return void 0;
  }
};
function above(dir, name) {
  for (let up = dir; ; up = dirname2(up)) {
    if (existsSync2(join2(up, name))) return up;
    if (up === dirname2(up)) return void 0;
  }
}
var has = (dir, name) => /^[\w@/.-]+$/.test(name) && !!above(dir, join2("node_modules", ".bin", name));
function reads(scripts, name, seen = /* @__PURE__ */ new Set()) {
  if (seen.has(name)) return [];
  seen.add(name);
  if (scripts[name] === void 0) return;
  const out = [];
  for (const part of [`pre${name}`, name, `post${name}`]) {
    const text = scripts[part];
    if (text === void 0) continue;
    out.push(text);
    for (const m of text.matchAll(/\b(?:npm|pnpm|yarn|bun) (?:run(?:-script)? )?(?:-s |--silent )?([\w:.-]+)/g)) if (scripts[m[1]] !== void 0 || m[1] === "test") {
      const more = reads(scripts, m[1], seen);
      if (!more) return;
      out.push(...more);
    }
    for (const m of text.matchAll(/\b(?:run-s|run-p|npm-run-all)\b([^;&|]*)/g)) for (const w of m[1].trim().split(/\s+/)) for (const s of Object.keys(scripts).filter((s2) => s2 === w || w.endsWith("*") && s2.startsWith(w.replace(/\*+$/, "")))) {
      const more = reads(scripts, s, seen);
      if (!more) return;
      out.push(...more);
    }
  }
  return out;
}
function kindOf(program, args, cwd) {
  const typed = [program, ...args].join(" ");
  let i = 0;
  const quiet = () => {
    while (args[i] && /^(-s|--silent|--if-present|--no|--no-install|--offline)$/.test(args[i])) i++;
  };
  const scripts = scriptsOf(cwd);
  let says;
  const run = (name) => {
    says = name && scripts ? reads(scripts, name) : void 0;
  };
  const called = () => {
    quiet();
    if (args[i] === "--") i++;
    if (args[i] && !args[i].startsWith("-") && has(cwd, args[i])) says = [args.slice(i).join(" ")];
  };
  quiet();
  if (program === "npm") {
    const word = args[i++];
    quiet();
    if (/^(test|t|tst)$/.test(word)) run("test");
    else if (/^(run|run-script)$/.test(word)) run(args[i]);
    else if (/^(exec|x)$/.test(word)) called();
  } else if (program === "npx") called();
  else if (program === "pnpm") {
    const word = args[i++];
    if (/^(test|t)$/.test(word)) run("test");
    else if (word === "run") {
      quiet();
      run(args[i]);
    } else if (word === "exec") called();
    else if (scripts?.[word] !== void 0) run(word);
    else if (word && !word.startsWith("-") && has(cwd, word)) says = [args.slice(i - 1).join(" ")];
  } else if (program === "node") {
    if (args.includes("--test") && !args.some((a) => /^(-e|--eval|-p|--print|-i|-)$/.test(a))) says = [typed];
  }
  if (!says?.length) return no;
  const why = keeps([...says, args.join(" ")]);
  return why ? { goes: false, why } : { goes: true, says };
}
var KEEPS = [
  [LONG, "it goes on until somebody ends it"],
  [LASTS, "it goes on until somebody ends it, or somebody watches it"],
  [OUTSIDE, "it may change something outside of the project"],
  [INSTALLS, "it changes what is installed here"],
  [UPDATES, "it writes down anew what a test expects"],
  [ELSEWHERE, "it looks outside of the project"]
];
var keeps = (texts) => KEEPS.find(([is]) => texts.some((t) => is.test(t)))?.[1];
var HERE = /\bhomedir\b|\bprocess\.env\.HOME\b|\blocalhost\b|\b127\.0\.0\.1\b|['"`]\/(Users|home|tmp|private|var|etc|Volumes)\//;
function liveKind(program, args, cwd, root) {
  const near = args.map((a) => a.startsWith(root + "/") ? relative2(cwd, a) || "." : a), kind = kindOf(program, near, cwd), words = [program, ...near];
  if (program !== "node" || kind.goes || kind.why) return { ...kind, words };
  const i = near.findIndex((a) => !a.startsWith("-")), file = near[i], tool = /(?:^|\/)node_modules\/\.bin\/([\w.-]+)$/.exec(file ?? "")?.[1];
  if (!file || near.slice(0, i).some((a) => !/^--(max-old-space-size=\d+|disable-warning=\w+|no-warnings|experimental-[\w-]+|enable-source-maps|conditions=\w+)$/.test(a))) return { ...no, words };
  if (tool) return { ...kindOf("npx", [tool, ...near.slice(i + 1)], cwd), words: ["npx", "--no", tool, ...near.slice(i + 1)] };
  const full = join2(cwd, file);
  let text = "";
  try {
    if (file.startsWith("/") || !`${realpathSync(full)}/`.startsWith(root + "/") || /(^|\/)node_modules\//.test(file)) return { ...no, words };
    text = readFileSync2(full, "utf8");
  } catch {
    return { ...no, words };
  }
  const why = keeps([near.join(" ")]) ?? (HERE.test(text) ? "it may look at something only this laptop has" : void 0);
  return why ? { goes: false, why, words, script: true } : { goes: true, says: [near.join(" ")], words, script: true };
}
var quoted = (words) => words.map((w) => /^[\w@%+=:,./-]+$/.test(w) ? w : `'${w.replaceAll("'", `'\\''`)}'`).join(" ");

// packages/cli/src/away/names.ts
var LIVE = `${brand.short.toUpperCase()}_LIVE`;
var AT = `${LIVE}_AT`;
var IN = `${brand.short.toUpperCase()}_IN`;
var ZSH = `${brand.short.toUpperCase()}_ZDOTDIR`;
var BASH = `${brand.short.toUpperCase()}_BASH_ENV`;

// packages/cli/src/away/run.ts
import { spawn } from "node:child_process";
import { writeSync } from "node:fs";
import { constants as system } from "node:os";
function end({ code, how }) {
  if (how) {
    for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.removeAllListeners(s);
    try {
      process.kill(process.pid, how);
    } catch {
    }
  }
  process.exit(how ? 128 + (system.signals[how] ?? 0) : code);
}
async function here(file, args, tap) {
  const began = performance.now(), off = mark("running");
  const child = tap?.same ? spawn("/bin/sh", ["-c", 'exec "$@" 2>&1', "sh", file, ...args], { stdio: ["inherit", "pipe", "ignore"] }) : spawn(file, args, { stdio: tap ? ["inherit", "pipe", "pipe"] : "inherit" });
  if (tap) {
    child.stdout?.on("data", (d) => {
      write(1, d);
      tap.on(d, 1);
    });
    child.stderr?.on("data", (d) => {
      write(2, d);
      tap.on(d, 2);
    });
  }
  const pass = (s) => {
    child.kill(s);
  }, none = () => {
  };
  process.on("SIGTERM", pass);
  process.on("SIGHUP", pass);
  process.on("SIGINT", none);
  try {
    return await new Promise((yes, no2) => {
      child.once("error", no2);
      child.once("exit", (code, how) => {
        const e = { code: code ?? 1, ...how && { how }, seconds: (performance.now() - began) / 1e3 };
        if (!tap) return yes(e);
        child.once("close", () => yes(e));
        setTimeout(() => yes(e), 500).unref();
      });
    });
  } finally {
    off();
    process.off("SIGTERM", pass);
    process.off("SIGHUP", pass);
    process.off("SIGINT", none);
  }
}
function write(to, data) {
  for (let i = 0; i < data.length; ) try {
    i += writeSync(to, data, i);
  } catch (e) {
    if (e.code !== "EAGAIN") return;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5);
  }
}

// packages/cli/src/away/away.ts
var find = (name) => (process.env.PATH ?? "").split(delimiter).map((p) => join3(p || ".", name)).find((p) => {
  try {
    accessSync(p, constants.X_OK);
    return statSync2(p).isFile();
  } catch {
    return false;
  }
});
async function become(file, args) {
  const p = process;
  if (p.execve) try {
    p.execve(file, [file, ...args], process.env);
  } catch {
  }
  return end(await here(file, args));
}
var heavy = () => Math.min(2, ways().heavy);
async function stood(program, file, args) {
  const cwd = process.cwd(), kind = liveKind(program, args, cwd, process.env[AT]), line = quoted(kind.words);
  const tells = (row) => {
    if (process.env.AWAY_LOG) try {
      appendFileSync2(process.env.AWAY_LOG, JSON.stringify({ t: Date.now(), line, ...row }) + "\n");
    } catch {
    }
  };
  const times = async (why, over = []) => {
    const looks = () => over.map((p) => lstatSync(join3(process.env[AT], p), { throwIfNoEntry: false })?.ctimeMs), was = looks(), e = await here(file, args), own = looks().map((t, i) => t !== void 0 && t !== was[i]);
    if (over.length) {
      makes(process.env[AT], over.filter((_, i) => own[i]));
      if (own.every(Boolean)) learn(cwd, line, (b) => {
        delete b.stays;
      });
    }
    if (kind.goes) ran(cwd, line, e.seconds);
    if (why && e.seconds >= heavy()) did({ line, cwd, seconds: e.seconds, why });
    tells({ seconds: e.seconds, why });
    return end(e);
  };
  if (!kind.goes) {
    if (!kind.why) {
      tells({ why: "none of ours" });
      return become(file, args);
    }
    if (/^it goes on/.test(kind.why)) {
      did({ line, cwd, seconds: 0, why: kind.why });
      return become(file, args);
    }
    return times(kind.why);
  }
  const book = open(cwd, line), usual = usually(book);
  if (kind.script && book.here.length > 1 && usual < heavy() && Date.now() - book.seen < DAY) return become(file, args);
  if (kind.script && usual < heavy()) return times("it was the first time, and nobody knew that it’s heavy");
  if (book.light && Date.now() - book.seen < DAY) {
    tells({ why: "light" });
    return become(file, args);
  }
  if (book.stays && book.stays.until > Date.now() && (book.stays.at ?? cwd) === cwd) return times(book.stays.why);
  const { trip } = await import("./away-trip.mjs"), went = await trip({ program, file, args, cwd, line, says: kind.says }, book, usual);
  if (!("code" in went)) return times(went.why, went.over);
  tells({ went: true, code: went.code });
  return end(went);
}
var given = () => {
  try {
    const s = fstatSync(0, { bigint: true });
    return !s.isCharacterDevice() && String(s.ino) !== process.env[IN];
  } catch {
    return false;
  }
};
async function main() {
  const [program, ...args] = process.argv.slice(2);
  if (program.startsWith("--")) return (await import("./away-trip.mjs")).helper(program.slice(2), args);
  const file = find(program);
  if (!file) {
    process.stderr.write(`${program}: command not found
`);
    process.exit(127);
  }
  if (process.env[LIVE] && !isOff() && !given()) return stood(program, file, args);
  const cwd = process.cwd(), kind = isOff() || !existsSync3(at("mine")) || given() ? { goes: false } : kindOf(program, args, cwd);
  if (!kind.goes) return become(file, args);
  const line = quoted([program, ...args]), book = open(cwd, line), w = ways(), usual = usually(book);
  if (book.here.length > 1 && usual < w.heavy && Date.now() - book.seen < DAY) return become(file, args);
  const asked = { program, file, args, cwd, line, says: kind.says };
  if (usual >= w.heavy) {
    const stays = book.stays && book.stays.until > Date.now() && (book.stays.at ?? cwd) === cwd ? book.stays.why : void 0, shown = Object.values(book.proofs).some((p) => Date.now() - p.t < WEEK);
    let why = stays;
    if (!stays && (!shown || isBusy(w))) {
      const { trip } = await import("./away-trip.mjs"), went = await trip(asked, book, usual);
      if ("code" in went) return end(went);
      why = went.why;
    } else why ??= "your laptop had room for it";
    const e2 = await here(file, args);
    ran(cwd, line, e2.seconds);
    did({ line, cwd, seconds: e2.seconds, why });
    return end(e2);
  }
  const e = await here(file, args), now = ran(cwd, line, e.seconds);
  if (usually(now) >= w.heavy) did({ line, cwd, seconds: e.seconds, why: "it was the first time" });
  end(e);
}
await main().catch((error) => {
  process.stderr.write(`${error.message}
`);
  process.exit(1);
});
