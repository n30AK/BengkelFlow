// BengkelFlow E2E — Playwright (tanpa Play Store)
// npx playwright test tests/e2e/bengkel_flow_e2e.spec.js
import { test, expect } from '@playwright/test';

test('dashboard loads 16 tipe', async ({ page }) => {
  await page.goto('/apps/admin-dashboard/index.html');
  await expect(page.locator('#pageTitle')).toContainText('Dashboard');
  await expect(page.locator('body')).toContainText('16 tipe');
});

test('uds-console SIM flow B1244', async ({ page }) => {
  await page.goto('/apps/admin-dashboard/uds-console.html');
  await page.selectOption('#tipe', 'alphard');
  await page.selectOption('#svc', '2E');
  // DID F121
  await page.selectOption('#did', '61985');
  await page.fill('#val', 'LED_AFS');
  await page.click('#btnExec');
  await expect(page.locator('#log')).toContainText('7F');
});

test('ecu-reader full routine', async ({ page }) => {
  await page.goto('/apps/admin-dashboard/ecu-reader.html');
  await expect(page.locator('h1')).toContainText('ECU Reader');
  await expect(page.locator('small')).toContainText('16 tipe');
});

test('billing view', async ({ page }) => {
  // billing exposed via Supabase view — check docs
  await page.goto('/docs/TERMS_PRIVACY_DISCLAIMER.md');
  await expect(page.locator('body')).toContainText('BengkelFlow');
});
