import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('load the sample, follow each evidence pair, and review the five findings', async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const apiRequests = [];
  page.on('request', request => {
    if (request.resourceType() === 'fetch' || request.resourceType() === 'xhr') {
      if (new URL(request.url()).origin !== new URL(baseURL).origin || new URL(request.url()).pathname.startsWith('/api')) apiRequests.push(request.url());
    }
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Catch Export Document Errors Before the Bank Does');
  await expect(page.getByText('Static UI Mockup · Sample Data (Round 1: No Backend)', { exact: true })).toBeVisible();
  await expect(page.locator('.upload-card')).toHaveCount(5);
  await expect(page.getByText('Sample: MT700-BD-2026-8841.txt', { exact: true })).toBeVisible();
  const lcChooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Attach Master LC (MT700/707)' }).click();
  await (await lcChooser).setFiles({ name: 'lc.txt', mimeType: 'text/plain', buffer: Buffer.from('placeholder') });
  await expect(page.getByText('Selected: lc.txt')).toBeVisible();
  const drag = await page.evaluateHandle(() => {
    const data = new DataTransfer();
    data.items.add(new File(['placeholder'], 'packing.pdf', { type: 'application/pdf' }));
    return data;
  });
  await page.locator('.upload-card').filter({ has: page.getByRole('heading', { name: 'Packing List' }) }).dispatchEvent('drop', { dataTransfer: drag });
  await expect(page.getByText('Selected: packing.pdf')).toBeVisible();
  await page.getByRole('button', { name: 'Remove Packing List' }).click();
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Attach Commercial Invoice' }).click();
  await (await chooser).setFiles({ name: 'preview.pdf', mimeType: 'application/pdf', buffer: Buffer.from('placeholder') });
  await expect(page.getByText('Selected: preview.pdf')).toBeVisible();
  await page.getByRole('button', { name: 'Load Sample Dhaka RMG Bundle' }).click();
  await expect(page.getByRole('status', { name: 'Simulation progress' })).toBeVisible();
  await expect(page).toHaveURL(/#auditor$/);
  const readiness = page.getByRole('progressbar', { name: 'Document readiness' });
  await expect(readiness).toHaveAttribute('value', '20');
  const samples = [
    ['Invoice Exceeds LC Amount', ':32B:', 'USD 186,200.00'],
    ['Carton Count Mismatch', ':45A:', '990 Cartons'],
    ['EXP Form HS-Code Conflict', ':45A:', '6109.90'],
    ['Low-Confidence Stamped Scan', ':44F:', 'HAMBRUG PORT'],
    ['Late Shipment Date Violation', ':44C:', '2026-12-08'],
  ];
  await expect(page.getByRole('heading', { name: 'Pre-bank audit report · MT700-BD-2026-8841' })).toBeVisible();
  await expect(page.locator('.report-finding')).toHaveCount(5);
  for (const [index, [name, tag, value]] of samples.entries()) {
    await page.locator('.audit-report').getByRole('button', { name: new RegExp(name) }).click();
    await expect(page.locator('.finding-number')).toHaveCSS('flex-shrink', '0');
    const badge = await page.locator('.finding-number').boundingBox();
    expect(badge.width).toBe(badge.height);
    await expect(page.locator('.swift [data-active="true"]')).toContainText(tag);
    await expect(page.locator('.evidence-table mark')).toContainText(value);
    const review = page.getByRole('button', { name: 'Mark Reviewed: ' + name });
    if (index === 3) {
      await expect(review).toBeDisabled();
      await page.getByLabel('Verified stamp text').fill('HAMBURG PORT');
      await page.getByRole('button', { name: 'Confirm Verified Text' }).click();
      await expect(page.getByText('Verified text recorded · HAMBURG PORT')).toBeVisible();
      await expect(review).toHaveAttribute('aria-pressed', 'true');
    } else {
      await review.click();
    }
    await expect(readiness).toHaveAttribute('value', String(20 + (index + 1) * 16));
  }
  expect(errors).toEqual([]);
  expect(apiRequests).toEqual([]);
});

test('copy the two outputs, open print preview, and inspect planned architecture', async ({ page }) => {
  await page.clock.install();
  await page.addInitScript(() => {
    window.copied = [];
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async value => window.copied.push(value) } });
    window.print = () => { window.printRequested = true; };
  });
  await page.goto('/#outputs');
  await expect(page.locator('.fix-table tbody tr')).toHaveCount(3);
  await page.getByRole('button', { name: 'Copy Fix List' }).click();
  await expect(page.getByRole('status')).toHaveText('Copied!');
  expect(await page.evaluate(() => window.copied[0])).toMatch(/Invoice Exceeds.*Carton Count Mismatch.*EXP Form HS-Code Conflict/s);
  await page.clock.runFor(2100);
  await expect(page.getByRole('status')).toBeEmpty();
  await page.getByRole('button', { name: 'Print Summary' }).click();
  expect(await page.evaluate(() => window.printRequested)).toBe(true);
  await page.getByRole('button', { name: 'Buyer LC Amendment Email Draft' }).click();
  await expect(page.locator('.email-body')).toContainText('261210');
  await page.getByRole('button', { name: 'Copy Email' }).click();
  await expect(page.getByRole('status')).toHaveText('Copied!');
  expect(await page.evaluate(() => window.copied[1])).toContain('261205');
  await page.clock.runFor(2100);
  await expect(page.getByRole('status')).toBeEmpty();
  await page.getByRole('link', { name: 'Architecture', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Sample discrepancy sources' })).toBeVisible();
  await expect(page.locator('.recharts-bar-rectangle')).toHaveCount(3);
  for (const name of ['Md. Rakib Hasan', 'Afra Ibnat', 'Safnur Islam Shemanto']) {
    await expect(page.getByText(name, { exact: true })).toBeVisible();
  }
});

test('fits mobile and passes accessibility checks across every view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const view of ['upload', 'auditor', 'outputs', 'architecture']) {
    await page.goto('/#' + view);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), view).toBeLessThanOrEqual(390);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })), view).toEqual([]);
  }
});
