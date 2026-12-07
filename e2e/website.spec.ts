import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { spawn, execSync, type ChildProcess } from 'node:child_process';

const WEBSITE_URL = 'http://127.0.0.1:3002';

const DOC_SLUGS = [
  'introduction',
  'installation',
  'quickstart',
  'configuration',
  'architecture',
  'detection',
  'channels',
  'privacy-audit',
  'api',
  'local-demo',
  'testing',
  'threat-model',
  'troubleshooting',
  'contributing',
];

async function waitForWebsite(timeoutMs = 15000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(WEBSITE_URL);
      if (res.ok) return;
    } catch {
      // wait
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timeout waiting for ${WEBSITE_URL}`);
}

test.describe('ShadowGate documentation website', () => {
  let server: ChildProcess | null = null;

  test.beforeAll(async () => {
    const pnpmCmd = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
    server = spawn(pnpmCmd, ['--filter', '@shadowgate/website', 'preview', '--port', '3002', '--host', '127.0.0.1'], {
      stdio: 'pipe',
      shell: true,
    });
    await waitForWebsite();
  });

  test.afterAll(() => {
    if (!server?.pid) return;
    try {
      if (process.platform === 'win32') {
        execSync(`taskkill /pid ${server.pid} /T /F`, { stdio: 'ignore' });
      } else {
        server.kill('SIGKILL');
      }
    } catch {
      // already stopped
    }
  });

  test('landing page renders cleanly, passes accessibility, and fits desktop & mobile viewports', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${WEBSITE_URL}/#/`);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/third-party scripts/i);
    await expect(page.getByRole('img', { name: /egress containment pipeline/i })).toBeVisible();

    const axe = await new AxeBuilder({ page }).analyze();
    const serious = axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(2);

    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(2);
    expect(errors).toEqual([]);
  });

  for (const slug of DOC_SLUGS) {
    test(`#/docs/${slug} renders cleanly with zero accessibility violations or overflow`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));

      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`${WEBSITE_URL}/#/docs/${slug}`);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('aside.docs-sidebar')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(2);

      const axe = await new AxeBuilder({ page }).analyze();
      const serious = axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(serious).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test('search modal filters docs and mobile drawer opens cleanly', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${WEBSITE_URL}/#/docs/introduction`);
    await page.getByRole('button', { name: /search docs/i }).click();
    await page.getByRole('searchbox', { name: /search documentation/i }).fill('verhoeff');
    await page.getByRole('button', { name: /data detection & encoding/i }).click();
    await expect(page.getByRole('heading', { level: 1, name: /data detection & encoding/i })).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: /toggle documentation menu/i }).click();
    await expect(page.locator('aside.docs-sidebar.open')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(2);
  });
});
