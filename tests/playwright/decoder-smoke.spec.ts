import { expect, test } from '@playwright/test';

const decodedOnly = {
  ok: true,
  found: false,
  auctionStatus: 'not_found',
  message: 'Vehicle decoded, but no Japanese auction record was found for this chassis.',
  decoded: {
    ok: true,
    input: 'NZE141-6048723',
    type: 'jdm_chassis',
    headline: 'Toyota Corolla Axio',
    make: 'Toyota',
    model: 'Corolla Axio',
    year: '',
    years: '2006–2012',
    chassisCode: 'NZE141',
    serial: '6048723',
    series: '',
    trim: '',
    generation: 'E140 (2006–2012)',
    body: 'Sedan',
    doors: '',
    engine: '1NZ-FE 1,496cc',
    engineLitres: '',
    cylinders: '',
    horsepower: '',
    power: '110 PS',
    fuel: 'Petrol',
    transmission: 'CVT',
    drive: 'FF (2WD)',
    manufacturer: '',
    plantCity: '',
    plantCountry: '',
    wmi: '',
    wmiMake: '',
    wmiCountry: '',
    vds: '',
    checkDigit: '',
    yearCode: '',
    plantCode: '',
    source: 'JP Sheet JDM chassis database',
    attribution: 'Decoded by JP Sheet — https://jpsheet.com',
    cached: true,
    note: '',
  },
};

test('shows the decoded vehicle card when no auction record exists', async ({ page }) => {
  await page.route('**/api/auction/search', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(decodedOnly),
    })
  );

  await page.goto('/auction-verification');
  await page.getByLabel(/chassis number or vin/i).fill('NZE141-6048723');
  await page.getByRole('button', { name: /decode & verify/i }).click();

  await expect(
    page.getByRole('heading', { name: /vehicle decoded — no japanese auction record found/i })
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Toyota Corolla Axio' })).toBeVisible();
  await expect(page.getByText('NZE141', { exact: true })).toBeVisible();
  await expect(page.getByText('1NZ-FE 1,496cc')).toBeVisible();
  await expect(page.getByRole('link', { name: /jp sheet decoder/i })).toHaveAttribute(
    'href',
    'https://jpsheet.com/decoder-api/'
  );
});
