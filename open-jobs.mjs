#!/usr/bin/env node
// Lists open jobs from public Greenhouse, Lever and Ashby job boards as CSV. Needs Node.js 18+, nothing else.
import { readFile, writeFile } from 'node:fs/promises';

const SEEN_FILE = 'seen-jobs.json';

const BOARDS = [
    {
        link: /(?:boards|job-boards)(?:\.eu)?\.greenhouse\.io\/([\w-]+)/i,
        url: (board) => `https://boards-api.greenhouse.io/v1/boards/${board}/jobs`,
        read: (data) => data.jobs.map((job) => [job.id, job.title, job.location?.name, job.first_published, job.absolute_url]),
    },
    {
        link: /jobs\.lever\.co\/([\w.-]+)/i,
        url: (board) => `https://api.lever.co/v0/postings/${board}?mode=json`,
        read: (data) => data.map((job) => [job.id, job.text, job.categories?.location, new Date(job.createdAt).toISOString(), job.hostedUrl]),
    },
    {
        link: /jobs\.ashbyhq\.com\/([\w.%-]+)/i,
        url: (board) => `https://api.ashbyhq.com/posting-api/job-board/${board}`,
        read: (data) => data.jobs.map((job) => [job.id, job.title, job.location, job.publishedAt, job.jobUrl]),
    },
];

// Quotes a value, and stops spreadsheets from running text that starts like a formula.
const cell = (value) => `"${String(value ?? '').replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`;

const args = process.argv.slice(2);
const onlyNew = args.includes('--new');
const links = args.filter((arg) => arg !== '--new');
if (!links.length) {
    console.error('Usage: node open-jobs.mjs [--new] <job board link> [more links...]');
    process.exit(1);
}

const seen = new Set(onlyNew ? JSON.parse(await readFile(SEEN_FILE, 'utf8').catch(() => '[]')) : []);
console.log('company,title,location,posted,link');
for (const link of links) {
    const type = BOARDS.find((candidate) => candidate.link.test(link));
    if (!type) {
        console.error(`Skipped ${link}: not a Greenhouse, Lever or Ashby link`);
        process.exitCode = 1;
        continue;
    }
    const board = link.match(type.link)[1];
    try {
        const response = await fetch(type.url(board), { signal: AbortSignal.timeout(30_000) });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        for (const [id, ...columns] of type.read(await response.json())) {
            const key = `${board}:${id}`;
            if (seen.has(key)) continue;
            seen.add(key);
            console.log([board, ...columns].map(cell).join(','));
        }
    } catch (error) {
        console.error(`Failed ${link}: ${error.message}`);
        process.exitCode = 1;
    }
}
if (onlyNew) await writeFile(SEEN_FILE, JSON.stringify([...seen]));
