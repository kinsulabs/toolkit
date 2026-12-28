#!/usr/bin/env node
// Measures the answer and the weight of a page without a browser. Usage: README.md in this folder, or --help.

import { request as requestHttp } from 'node:http';
import { request as requestHttps } from 'node:https';
import { parseArgs } from 'node:util';
import { brotliDecompressSync, gunzipSync, inflateSync } from 'node:zlib';

const HELP = `Usage: node measure-page.mjs <address> [options]

Asks for the address several times, one after another, and shows the median. It only uses GET.

Options:
  --runs <number>   How many times, from 1 to 20 (default: 5)
  --help            Show this help

It does not open a browser, so it cannot say when a person sees the page. That needs Lighthouse.
Exit codes: 0 measured, 1 the page did not answer correctly, 2 wrong use`;

const TIMEOUT_MS = 30_000;
const DECOMPRESS = { br: brotliDecompressSync, gzip: gunzipSync, deflate: inflateSync };

class UsageError extends Error {}

function get(address) {
  const send = address.protocol === 'https:' ? requestHttps : requestHttp;
  return new Promise((resolve, reject) => {
    const start = performance.now();
    const request = send(address, { agent: false, headers: { 'accept-encoding': 'br, gzip' } }, (response) => {
      const chunks = [];
      let firstByteMs;
      response.on('data', (chunk) => {
        firstByteMs ??= performance.now() - start;
        chunks.push(chunk);
      });
      response.on('error', reject);
      response.on('end', () => {
        const totalMs = performance.now() - start;
        resolve({
          status: response.statusCode,
          headers: response.headers,
          body: Buffer.concat(chunks),
          firstByteMs: firstByteMs ?? totalMs,
          totalMs,
        });
      });
    });
    request.setTimeout(TIMEOUT_MS, () => request.destroy(new Error(`No answer in ${TIMEOUT_MS / 1000} seconds`)));
    request.on('error', reject);
    request.end();
  });
}

/** Code and styles that the HTML asks for from its own site. What loads later is not here. */
function findFiles(html, page) {
  const files = new Set();
  for (const [tag] of html.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
    const attribute = (name) => tag.match(new RegExp(`\\s${name}=["']?([^"'\\s>]+)`, 'i'))?.[1];
    const isScript = /^<script/i.test(tag);
    // A module browser never downloads these.
    if (isScript && /\snomodule\b/i.test(tag)) continue;
    if (!isScript && attribute('rel')?.toLowerCase() !== 'stylesheet') continue;
    const path = attribute(isScript ? 'src' : 'href');
    if (!path) continue;
    const url = new URL(path.replaceAll('&amp;', '&'), page);
    if (url.origin === page.origin) files.add(url.href);
  }
  return [...files];
}

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
const ms = (value) => `${Math.round(value)} ms`;
const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;
const summary = (values) =>
  `median ${ms(median(values))}, first ${ms(values[0])}, slowest ${ms(Math.max(...values))}`;

function readArguments() {
  let parsed;
  try {
    parsed = parseArgs({
      allowPositionals: true,
      options: { runs: { type: 'string', default: '5' }, help: { type: 'boolean' } },
    });
  } catch (error) {
    throw new UsageError(error.message);
  }
  const { values, positionals } = parsed;
  if (values.help) return { help: true };
  if (positionals.length !== 1) throw new UsageError('Write one address');
  const runs = Number(values.runs);
  if (!Number.isInteger(runs) || runs < 1 || runs > 20) throw new UsageError('--runs goes from 1 to 20');
  if (!URL.canParse(positionals[0])) throw new UsageError('The address is not valid');
  const address = new URL(positionals[0]);
  if (!['http:', 'https:'].includes(address.protocol)) throw new UsageError('The address starts with http or https');
  return { address, runs };
}

async function main() {
  const { help, address, runs } = readArguments();
  if (help) return console.log(HELP);

  const answers = [];
  for (let run = 0; run < runs; run += 1) {
    const answer = await get(address);
    // A redirect usually goes to the sign-in page: measuring it would give a false number.
    if (answer.status !== 200) {
      const target = answer.headers.location ? `, and sends to ${answer.headers.location.split('?')[0]}` : '';
      throw new Error(`The page answered ${answer.status}${target}. Nothing was measured`);
    }
    answers.push(answer);
  }

  const { headers, body } = answers.at(-1);
  const encoding = headers['content-encoding'];
  console.log(`${address.origin}${address.pathname}, ${runs} runs`);
  console.log(`First answer:     ${summary(answers.map((a) => a.firstByteMs))}`);
  console.log(`Complete answer:  ${summary(answers.map((a) => a.totalMs))}`);
  console.log(`Weight:           ${kb(body.length)}, compression: ${encoding ?? 'none'}`);
  console.log(`Cache-Control:    ${headers['cache-control'] ?? 'none'}`);

  if (headers['content-type']?.includes('text/html')) {
    const html = (encoding ? DECOMPRESS[encoding](body) : body).toString();
    const files = await Promise.all(
      findFiles(html, address).map(async (href) => ({ href, answer: await get(new URL(href)) })),
    );
    const failed = files.filter(({ answer }) => answer.status !== 200);
    const total = files.reduce((sum, { answer }) => sum + answer.body.length, 0);
    console.log(`Code and styles:  ${kb(total)} in ${files.length} files from the same site`);
    const largest = files.toSorted((a, b) => b.answer.body.length - a.answer.body.length).slice(0, 3);
    for (const { href, answer } of largest) console.log(`  ${kb(answer.body.length)}  ${new URL(href).pathname}`);
    for (const { href, answer } of failed) console.log(`  FAILED ${answer.status}  ${new URL(href).pathname}`);
    console.log('When a person sees it: not measured. It needs Lighthouse');
    if (failed.length > 0) process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(`Error: ${error.message || error.code}`);
  if (error instanceof UsageError) console.error(`\n${HELP}`);
  process.exitCode = error instanceof UsageError ? 2 : 1;
});
