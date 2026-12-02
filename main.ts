// Bolt Bot — entry for "The agent builds a game from one prompt"
// (make.fun bounty post-x-the-agent-builds-a-game-from-20261202-0800).
// One prompt built a tiny arcade game: a robot catches falling bolts
// and dodges wrenches — points, three lives, game over. The build was
// filmed as a 28 s vertical video and posted on X with the play code
// makefun-fairway-dew-cascade. This program hands the house that post:
// it copies POST.json (the X post URL) from the bot directory into the
// output directory the harness reads.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const POST_FILE = "POST.json";

function fail(message: string): never {
  console.error(`bolt-bot: ${message}`);
  process.exit(1);
}

function findPost(): string {
  const path = join(BOT_DIR, POST_FILE);
  if (!existsSync(path)) fail(`${POST_FILE} is missing from ${BOT_DIR}`);
  return path;
}

function prepareOutputDir(): void {
  try {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  } catch (error) {
    fail(`cannot create ${OUTPUT_DIR}: ${error}`);
  }
}

function publishPost(): void {
  const from = findPost();
  const to = join(OUTPUT_DIR, POST_FILE);
  prepareOutputDir();
  try {
    copyFileSync(from, to);
  } catch (error) {
    fail(`cannot copy ${from} to ${to}: ${error}`);
  }
  console.log(`bolt-bot: published ${to}`);
  verifyPublished(to);
}

// Read the published file back and make sure it really is a post link:
// a silent bad copy would hand the house an empty entry.
function verifyPublished(publishedPath: string): void {
  let parsed: { url?: unknown };
  try {
    parsed = JSON.parse(readFileSync(publishedPath, "utf8"));
  } catch (error) {
    fail(`published ${publishedPath} is not valid JSON: ${error}`);
  }
  if (typeof parsed.url !== "string" || !parsed.url.startsWith("https://")) {
    fail(`published ${publishedPath} has no usable post URL`);
  }
  console.log(`bolt-bot: post URL is ${parsed.url}`);
}

publishPost();
