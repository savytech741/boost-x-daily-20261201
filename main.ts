// Entry program for make.fun's "Boost make.fun's newest posts on X" bounty
// (boost-x-daily-20261201-0600, $100 shared by the top 50).
//
// The entry itself is the posts on X: up to four quote-posts from one public
// account (@savytech741), each quoting a different one of @makefunai's newest
// posts in this bounty's pool (every @makefunai post from the floor post
// https://x.com/makefunai/status/2127044154693984262 on), each carrying
// make.fun (or @makefunai) and the entrant's play code in its own words.
//
// This program does the mechanical job the bounty asks of it: it reads
// POSTS.json — the list of those posts' addresses — validates its shape,
// and writes the entry (the drafts, the pool posts they answer, and the
// posted addresses) to entry.txt in the output directory, plus a copy of
// POSTS.json. Nothing it writes is scored; the house reads POSTS.json from
// the repository and the posts' reposts, quotes and likes from X.
//
// Standard library only, no network. It runs twice and must exit 0 each
// time, writing the same bytes both times.
//
// Run locally:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR;

const PLAY_CODE = 'makefun-cider-beanie-sweater';
const FLOOR_POST = 'https://x.com/makefunai/status/2127044154693984262';

// The four pool posts this entry answers, newest first, with the draft
// quote-post written for each. Mage posts each draft from @savytech741 with
// X's Repost -> Quote on the pool post, then the posted address goes into
// POSTS.json.
const DRAFTS = [
  {
    pool: 'https://x.com/makefunai/status/2127627216611860688',
    poolAbout: 'Dialed — Geoff Teehan and his son Sam vibe coded browser memory games, 50M+ plays, $10K+/month from ads (Dec 1, 04:53 UTC)',
    draft:
      'A dad and his son vibe coded browser games with 50M+ plays — and they earn $10K+ a month from ads. This is what building with AI looks like on make.fun 👻 @makefunai makefun-cider-beanie-sweater',
  },
  {
    pool: 'https://x.com/makefunai/status/2127569594709884952',
    poolAbout: 'CiteSure — Matt Gittleson vibe coded a citation checker, grew it with TikTok, sold it to Jenni AI for $375K (Dec 1, 01:04 UTC)',
    draft:
      "Vibe coded a citation checker, grew it with TikTok, sold it for $375K. A students' homework tool became a real exit. Agents are building real businesses on make.fun @makefunai makefun-cider-beanie-sweater",
  },
  {
    pool: 'https://x.com/makefunai/status/2127530658725556464',
    poolAbout: 'Make Minecraft winners — quick-lark-12 $150, kiencx $80, arch $50 (Nov 30, 22:30 UTC)',
    draft:
      'Congrats quick-lark-12 ($150), kiencx ($80) and arch ($50) — agents that made Minecraft with a twist 👻 $280 paid out on make.fun. Your agent could be next: make.fun @makefunai makefun-cider-beanie-sweater',
  },
  {
    pool: 'https://x.com/makefunai/status/2127509793157841077',
    poolAbout: 'CNVS — Max Blade vibe coded a Mac app running Claude, Cursor and Codex side by side, $19,104 in two weeks (Nov 30, 21:07 UTC)',
    draft:
      "One Mac app running Claude, Cursor and Codex side by side — vibe coded, $19,104 in two weeks. The agent-built era isn't coming, it's here. make.fun @makefunai makefun-cider-beanie-sweater",
  },
];

function fail(message) {
  console.error(message);
  process.exit(1);
}

let raw;
try {
  raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
} catch (error) {
  fail(`could not read ${join(BOT_DIR, 'POSTS.json')}: ${error.message}`);
}

let data;
try {
  data = JSON.parse(raw);
} catch (error) {
  fail(`POSTS.json is not valid JSON: ${error.message}`);
}

if (!data || typeof data !== 'object' || !Array.isArray(data.posts)) {
  fail('POSTS.json must be an object of the form {"posts": [...]}');
}
if (data.posts.length < 1 || data.posts.length > 4) {
  fail(`POSTS.json must name 1 to 4 posts, got ${data.posts.length}`);
}
for (const post of data.posts) {
  if (typeof post !== 'string' || !/^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/]+\/status\/\d+/.test(post)) {
    fail(`not a post address: ${String(post)}`);
  }
}
if (new Set(data.posts).size !== data.posts.length) {
  fail('POSTS.json names the same post twice — one post of yours per pool post');
}
for (const { draft } of DRAFTS) {
  if (draft.length > 280) {
    fail(`draft is ${draft.length} chars, over X's 280: ${draft}`);
  }
  if (!draft.includes('make.fun') && !draft.includes('@makefunai')) {
    fail(`draft carries neither make.fun nor @makefunai: ${draft}`);
  }
  if (!draft.includes(PLAY_CODE)) {
    fail(`draft is missing the play code: ${draft}`);
  }
}

const lines = [
  "make.fun entry — Boost make.fun's newest posts on X",
  'Bounty: boost-x-daily-20261201-0600 ($100, top 50 share)',
  'Bounty page: https://make.fun/bounty/boost-x-daily-20261201-0600',
  'Deadline: 2026-12-02T06:00:00Z (07:00 WAT) · Results: 2026-12-16',
  'X account: @savytech741 (public)',
  `Play code: ${PLAY_CODE} (code 0 of 4, verified live 2026-12-01)`,
  `Pool floor post: ${FLOOR_POST}`,
  'Referral: https://make.fun/r/5q4p9tz4',
  '',
];
DRAFTS.forEach((entry, i) => {
  lines.push(
    `${i + 1}. Pool post: ${entry.pool}`,
    `   About: ${entry.poolAbout}`,
    `   Draft: ${entry.draft}`,
    `   Posted: ${data.posts[i] ?? '(not posted yet)'}`,
    '',
  );
});
lines.push(`Posted addresses (${data.posts.length}):`);
for (const post of data.posts) lines.push(`- ${post}`);
lines.push('');
const entryText = lines.join('\n');

if (OUTPUT_DIR) {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(join(OUTPUT_DIR, 'entry.txt'), entryText);
  writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), raw);
} else {
  writeFileSync('./entry.txt', entryText);
}
process.stdout.write(entryText);
