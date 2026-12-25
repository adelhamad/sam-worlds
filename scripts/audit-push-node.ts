// The push endpoints must load in plain Node the way Vercel runs them: each
// .ts file becomes a .js file, and Node resolves the imports (no bundler, so an
// import without ".js" crashes the function with a 500). This does the same in a
// temporary folder and calls both endpoints with no keys: the honest answer is 503.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import ts from "typescript";

const ROOT = resolve(import.meta.dirname, "..");
const FILES = [
  "api/push.ts", "api/push-send.ts", "api/_lib/pushEnv.ts", "api/_lib/pushHandlers.ts", "api/_lib/pushLogic.ts",
  "src/engine/notify/feelings.ts",
];
const PROBE = `
const { POST } = await import("./api/push.js");
const { GET } = await import("./api/push-send.js");
const a = await POST(new Request("https://app.test/api/push", { method: "POST", body: "{}" }));
const b = await GET(new Request("https://app.test/api/push-send"));
// With keys the sender must build too (nothing is sent: the store is empty of devices here).
const webpush = await import("web-push");
const keys = webpush.generateVAPIDKeys();
Object.assign(process.env, { VITE_PUSH_PUBLIC_KEY: keys.publicKey, VAPID_PRIVATE_KEY: keys.privateKey, VAPID_SUBJECT: "mailto:test@app.test" });
const { realSender } = await import("./api/_lib/pushEnv.js");
console.log(JSON.stringify([a.status, b.status, typeof realSender()]));
`;

export async function auditPushNode(): Promise<string[]> {
  const dir = mkdtempSync(join(tmpdir(), "push-node-"));
  try {
    for (const file of FILES) {
      const { outputText } = ts.transpileModule(await Bun.file(join(ROOT, file)).text(), {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      });
      const out = join(dir, file.replace(/\.ts$/, ".js"));
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, outputText);
    }
    writeFileSync(join(dir, "package.json"), '{"type":"module"}');
    writeFileSync(join(dir, "probe.js"), PROBE);
    symlinkSync(join(ROOT, "node_modules"), join(dir, "node_modules"));
    // Dev check: runs the installed node on files made above.
    // eslint-disable-next-line sonarjs/no-os-command-from-path
    const run = spawnSync("node", ["probe.js"], { cwd: dir, encoding: "utf8", env: { PATH: process.env.PATH } });
    const got = run.stdout.trim();
    return got === '[503,503,"function"]' ? [] : [`push endpoints do not run in plain node: ${got || run.stderr.slice(0, 400)}`];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  const failures = await auditPushNode();
  console.log(failures[0] ?? "Push endpoints load in plain node and answer 503 without keys");
  process.exit(failures.length ? 1 : 0);
}
