import { current, fiction, media, readingTime, report, songs, trends } from '../data';
import { expect, test } from '../fixtures';

const percent = (share: number) => `${Math.round(share * 100)}%`;
const latest = current(42, readingTime);

test('the home page leads to the current readings', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL(/\/current\/$/);
    await expect(page.getByRole('heading', { name: '01/15/2026 12:05:09 PM' })).toBeVisible();
    await expect(page.getByRole('heading', { name: String(latest.aqi25), exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: `${latest.temperature}° F` })).toBeVisible();
    await expect(page.getByRole('row', { name: 'AQI 2.5 < 50' })).toContainText(percent(trends.aqi25));
    await expect(page.getByRole('listitem').filter({ hasText: '1 week' })).toContainText(String(latest.stats.pm251Week?.aqi));
});

test('new readings appear at the next refresh, without a reload', async ({ page, data }) => {
    await page.clock.install();
    await page.goto('/current/');
    await expect(page.getByRole('heading', { name: '42', exact: true })).toBeVisible();

    data['current.json'] = current(57, readingTime + 60);
    await page.clock.runFor(31_000);

    await expect(page.getByRole('heading', { name: '57', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: '01/15/2026 12:06:09 PM' })).toBeVisible();
});

test('trends draws the recent readings and changes the parameter', async ({ page }) => {
    await page.goto('/trends/');

    const chart = page.locator('.highcharts-container');
    await expect(chart.locator('.highcharts-series path.highcharts-graph')).toHaveAttribute('d', /^M /);
    await expect(chart.locator('.highcharts-xaxis-labels')).toContainText('12:05 PM');
    await expect(chart).toContainText('Good');

    await page.getByRole('combobox').first().click();
    await page.getByRole('option', { name: 'Humidity %' }).click();
    await expect(chart).not.toContainText('Good');
});

test('all time shows the report, the greatest hits and the 420 club', async ({ page }) => {
    await page.goto('/all-time/');

    await expect(page.getByRole('heading', { name: 'MINAIR, ALL TIME HIGHS' })).toBeVisible();
    await expect(page.getByText(`${report.totals.readings.toLocaleString('en-US')} readings across`)).toBeVisible();

    await page.getByRole('button', { name: /AQI values$/ }).click();
    await page.getByRole('button', { name: 'Show readings for PM2.5 AQI 420' }).click();
    await expect(page.getByRole('table', { name: 'Raw readings for PM2.5 AQI 420' })).toContainText('Jan 15, 2026');

    await page.getByRole('button', { name: 'Enter the club' }).click();
    await expect(page.getByRole('table', { name: 'Every exact AQI 420 match' })).toContainText('Jan 15, 2026');
});

test('songs are listed with their lyrics', async ({ page }) => {
    await page.goto('/songs/');

    for (const song of songs) await expect(page.getByText(song.title)).toBeVisible();
    await page.getByText('Lyrics').first().click();
    await expect(page.getByText('first invented line')).toBeVisible();
});

test('videos are listed after the password and open their page', async ({ page }) => {
    await page.goto('/videos/');

    await page.getByRole('textbox').fill('cocks');
    await page.getByRole('button', { name: 'Whatever' }).click();
    await page.getByRole('heading', { name: 'Minair Seminair', exact: true }).click();

    await expect(page).toHaveURL(/\/minair-seminair\/$/);
    await expect(page.locator('video source')).toHaveAttribute('src', 'https://cdn.typedefinc.com/minair/videos/minair-seminair.mp4');
});

test('a video page loads by its own address', async ({ page }) => {
    await page.goto('/rap-n-roll/');

    await expect(page.getByRole('heading', { name: "Minair Rap n' Roll" })).toBeVisible();
    await expect(page.locator('video source')).toHaveAttribute('src', 'https://cdn.typedefinc.com/minair/videos/minair-rap-n-roll.mp4');
});

test('fiction opens a chapter after the age question', async ({ page }) => {
    await page.goto('/fiction/');

    await page.getByRole('button', { name: 'YES' }).click();
    const [story] = fiction;
    await page.getByText(story?.chapter ?? '').click();
    await expect(page.getByText('An invented story about clean air.')).toBeVisible();
});

test('fans shows what was submitted, and by whom', async ({ page }) => {
    await page.goto('/fans/');

    for (const item of media) await expect(page.getByText(`by ${item.submittedBy}`)).toBeVisible();
    await expect(page.getByRole('img', { name: 'meme' })).toHaveAttribute('src', /\/minair\/fans\/meme\.png$/);
});

test('donations says how to give', async ({ page }) => {
    await page.goto('/donations/');

    await expect(page.getByText('Venmo @Minair-Report')).toBeVisible();
});

test('an unknown address is not found', async ({ page }) => {
    const response = await page.goto('/no-such-page/');

    expect(response?.status()).toBe(404);
});
