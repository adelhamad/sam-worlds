// One-time setup of push reminders on Vercel, run by the owner:
//   bun run push:setup you@example.com
// Makes the keys and stores them as production environment variables through
// the Vercel CLI (`bunx vercel login` first). Secrets go straight from here to
// Vercel: never printed, never written to a file. It never replaces a key that
// is already there — that would cut off every registered device.
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { generateVAPIDKeys } from "web-push";

const PROJECT = "sam-worlds";
const email = process.argv[2] ?? "";

function vercel(args: string[], input?: string): { ok: boolean; out: string } {
  // Owner's own tool, run by hand.
  // eslint-disable-next-line sonarjs/no-os-command-from-path
  const run = spawnSync("bunx", ["vercel", ...args], { input, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] });
  return { ok: run.status === 0, out: `${run.stdout}\n${run.stderr}` };
}

function stop(message: string): never {
  console.error(message);
  process.exit(1);
}

if (!/^[^\s@]+@[^\s@]+$/.test(email)) stop("Give the contact email push services ask for: bun run push:setup you@example.com");
if (!vercel(["whoami"]).ok) stop("Not signed in to Vercel. Run: bunx vercel login");
if (!existsSync(".vercel/project.json") && !vercel(["link", "--yes", "--project", PROJECT]).ok) stop(`Could not link this folder to the Vercel project "${PROJECT}".`);

const listed = vercel(["env", "ls", "production"]);
if (!listed.ok) stop(`Could not read the project's variables:\n${listed.out}`);
const has = (name: string) => new RegExp(`\\b${name}\\b`).test(listed.out);

const pair = ["VITE_PUSH_PUBLIC_KEY", "VAPID_PRIVATE_KEY"].filter(has);
if (pair.length === 1) stop(`Only ${pair[0]} is set. The two keys belong together: remove it in Vercel, then run this again.`);

const keys = generateVAPIDKeys();
const wanted: { name: string; value: string; secret: boolean }[] = [
  { name: "VITE_PUSH_PUBLIC_KEY", value: keys.publicKey, secret: false },
  { name: "VAPID_PRIVATE_KEY", value: keys.privateKey, secret: true },
  { name: "VAPID_SUBJECT", value: `mailto:${email}`, secret: false },
  { name: "CRON_SECRET", value: randomBytes(32).toString("hex"), secret: true },
];
for (const { name, value, secret } of wanted) {
  if (has(name)) {
    console.log(`${name}: already there, kept`);
    continue;
  }
  const added = vercel(["env", "add", name, "--environment", "production", secret ? "--sensitive" : "--no-sensitive", "--yes"], value);
  if (!added.ok) stop(`${name}: could not be added\n${added.out.replaceAll(value, "***")}`);
  console.log(`${name}: added`);
}

const store = has("KV_REST_API_URL") && has("KV_REST_API_TOKEN");
console.log(store
  ? "Store: found.\nLast step: redeploy the app (Vercel → Deployments → Redeploy), then turn reminders on in the Parent Section."
  : "Store: still missing.\nNext: Vercel → sam-worlds → Storage → add \"Upstash for Redis\" (free plan) and connect it to the project.\nThen redeploy, and turn reminders on in the Parent Section.");
