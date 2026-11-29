// Read-only data for the public Pebble browser demo, derived at build time from
// the fictional sample in src/data/pebble. Nothing here reads a real Pebble store.
import { createHash } from "node:crypto";
import { demoRepo } from "../data/pebble/demo-garden-log";

type Snapshot = Record<string, string>;
export type Row = [kind: "+" | "-" | " ", line: number | null, text: string];
export interface Change {
  path: string;
  status: "added" | "modified" | "deleted";
  hunks: { header: string; rows: Row[] }[];
}
export interface Commit {
  id: string;
  short: string;
  parent?: string;
  subject: string;
  body: string;
  author: string;
  date: string;
  when: string;
  snapshot: Snapshot;
  changes: Change[];
}
export interface TreeDir {
  path: string;
  dirs: string[];
  files: { name: string; path: string; size: number }[];
}

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
export const size = (n: number) =>
  n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} KB`;
export const bytes = (s: string) => new TextEncoder().encode(s).length;
const lines = (s?: string) => (s ? s.replace(/\n$/, "").split("\n") : []);

// Line diff (LCS); demo files are tiny. Hunks keep three lines of context.
function diff(before?: string, after?: string) {
  const a = lines(before), b = lines(after);
  const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ops: { k: Row[0]; ai: number; bi: number; t: string }[] = [];
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) ops.push({ k: " ", ai: i++, bi: j++, t: a[i - 1] });
    else if (i < a.length && (j === b.length || L[i + 1][j] >= L[i][j + 1])) ops.push({ k: "-", ai: i++, bi: j, t: a[i - 1] });
    else ops.push({ k: "+", ai: i, bi: j++, t: b[j - 1] });
  }
  const changed = ops.map((o, n) => (o.k !== " " ? n : -1)).filter((n) => n >= 0);
  const hunks: Change["hunks"] = [];
  let n = 0;
  while (n < changed.length) {
    let start = Math.max(0, changed[n] - 3), end = Math.min(ops.length, changed[n] + 4);
    while (n + 1 < changed.length && changed[n + 1] - 3 <= end) end = Math.min(ops.length, changed[++n] + 4);
    n++;
    const slice = ops.slice(start, end);
    const oldCount = slice.filter((o) => o.k !== "+").length, newCount = slice.filter((o) => o.k !== "-").length;
    const oldStart = oldCount ? slice.find((o) => o.k !== "+")!.ai + 1 : 0;
    const newStart = newCount ? slice.find((o) => o.k !== "-")!.bi + 1 : 0;
    hunks.push({
      header: `@@ -${oldStart},${oldCount} +${newStart},${newCount} @@`,
      rows: slice.map((o) => [o.k, o.k === "-" ? o.ai + 1 : o.bi + 1, o.t]),
    });
  }
  return hunks;
}

function build() {
  const out: Commit[] = [];
  let snapshot: Snapshot = {};
  for (const c of demoRepo.commits) {
    const before = snapshot;
    snapshot = { ...before };
    const changes: Change[] = [];
    for (const [path, content] of Object.entries(c.files).sort()) {
      if (content === null) delete snapshot[path];
      else snapshot[path] = content;
      changes.push({
        path,
        status: content === null ? "deleted" : path in before ? "modified" : "added",
        hunks: diff(before[path], content ?? undefined),
      });
    }
    const parent = out.at(-1)?.id;
    const id = sha(JSON.stringify({ parent, ...c, snapshot }));
    out.push({
      id,
      short: id.slice(0, 12),
      parent,
      subject: c.subject,
      body: c.body,
      author: demoRepo.author,
      date: c.date,
      when: c.date.slice(0, 10),
      snapshot,
      changes,
    });
  }
  return out;
}

export const repo = {
  ...demoRepo,
  base: `/pebble/repos/${demoRepo.slug}`,
  commits: build(),
};
export const repos = [repo];
export const latest = () => repo.commits[repo.commits.length - 1];
export const findCommit = (short: string) => repo.commits.find((c) => c.short === short)!;
export const commitUrl = (short: string) => `${repo.base}/commit/${short}/`;
export const treeUrl = (short: string, dir = "") => `${repo.base}/tree/${short}/${dir ? dir + "/" : ""}`;
export const blobUrl = (short: string, path: string) => `${repo.base}/blob/${short}/${path}/`;

export function trees(c: Commit) {
  const dirs = new Map<string, TreeDir>([["", { path: "", dirs: [], files: [] }]]);
  for (const path of Object.keys(c.snapshot).sort()) {
    const parts = path.split("/");
    for (let i = 1; i < parts.length; i++) {
      const dir = parts.slice(0, i).join("/");
      if (!dirs.has(dir)) {
        dirs.set(dir, { path: dir, dirs: [], files: [] });
        dirs.get(parts.slice(0, i - 1).join("/"))!.dirs.push(dir);
      }
    }
    dirs.get(parts.slice(0, -1).join("/"))!.files.push({ name: parts.at(-1)!, path, size: bytes(c.snapshot[path]) });
  }
  return dirs;
}
