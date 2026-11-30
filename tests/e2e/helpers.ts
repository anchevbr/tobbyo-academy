import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import { chromium, type Browser } from 'playwright';
import { createApp } from '../../server/server.ts';

/** Chromium from Playwright (`npx playwright install chromium`), or another Chrome when CHROMIUM_PATH points at it. */
export const launch = (): Promise<Browser> => chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

export async function start(): Promise<{ base: string; dataDir: string; browser: Browser; stop: () => Promise<void> }> {
  const dataDir = mkdtempSync(join(tmpdir(), 'tb-e2e-'));
  const server = createApp({ root: new URL('../../dist/', import.meta.url).pathname, dataDir, log: false });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const browser = await launch();
  return { base, dataDir, browser, stop: async () => { await browser.close(); await new Promise<void>((r) => server.close(() => r())); } };
}
