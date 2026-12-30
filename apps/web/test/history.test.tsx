import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import History from '../src/components/history';
import SpikeTable from '../src/components/history/spikes';
import type { HistoryReport } from '../src/components/history/types';
import { historyDataPath } from '../src/constants';
import { classes } from '../src/styles';

// jsdom cannot draw charts.
vi.mock('highcharts-react-official', () => ({ default: () => null }));

const groups = [151, 200, 200.5, 201, 420].map((aqi, index) => ({ aqi, count: index + 1, path: `spikes/aqi-${aqi}` }));

const month = (name: string, mean: number) => ({
    month: name,
    readings: 10,
    days_observed: 2,
    spike_readings: 0,
    matches_420: 0,
    aqi_2_5_count: 10,
    aqi_2_5_mean: mean,
    aqi_2_5_min: 1,
    aqi_2_5_max: 90,
});

const report: HistoryReport = {
    source: 'invented.csv',
    generated: '2022-04-01T00:00:00Z',
    timezone: 'America/New_York',
    spike_threshold: 150,
    totals: {
        readings: 20,
        days_observed: 4,
        aqi_2_5_count: 20,
        aqi_2_5_mean: 30,
        aqi_2_5_max: 90,
        aqi_2_5_median: 28,
        aqi_2_5_p95: 80,
        spike_readings: 0,
    },
    quality: { source_rows: 20, invalid_timestamps: 0, undated_420: 0, total_420: 0 },
    metrics: [{ metric: 'aqi_2_5', label: 'PM2.5 AQI', unit: 'AQI', count: 20, mean: 30, min: 1, max: 90 }],
    monthly: [month('2022-01', 25), month('2022-03', 35)],
    categories: [
        { band: 0, readings: 15 },
        { band: 1, readings: 5 },
    ],
    spikes: [],
};

beforeEach(() => {
    vi.stubGlobal('fetch', async (url: string) => {
        const file = url.replace(`${historyDataPath}/`, '');
        return Response.json(file === 'summary.json' ? report : groups);
    });
});

afterEach(() => vi.unstubAllGlobals());

it('puts each spike value in its AQI band, highest band first, and adds up the counts', async () => {
    render(<SpikeTable classes={classes} timezone="America/New_York" readingDate={() => ''} />);

    const buttons = await screen.findAllByRole('button', { name: /AQI values$/ });
    expect(buttons.map((button) => [button.textContent, button.closest('tr')?.lastElementChild?.textContent])).toEqual([
        ['Hazardous++ (401–500)', '5'],
        ['Very Unhealthy (201–300)', '7'],
        ['Unhealthy (151–200)', '3'],
    ]);

    fireEvent.click(screen.getByRole('button', { name: 'Show Very Unhealthy AQI values' }));
    expect(await screen.findByRole('button', { name: 'Show readings for PM2.5 AQI 200.5' })).toBeTruthy();
});

it('keeps a month without readings as a gap in the monthly numbers and shows the category shares', async () => {
    render(<History classes={classes} useWhite={false} />);

    expect(await screen.findByText('Jan 2022 – Mar 2022')).toBeTruthy();
    const monthly = screen.getByRole('table', { name: 'Monthly statistics', hidden: true });
    const rows = within(monthly).getAllByRole('row', { hidden: true }).slice(1);
    expect(rows.map((row) => Array.from(row.children, (cell) => cell.textContent).slice(0, 4))).toEqual([
        ['Jan 2022', '10', '2', '25'],
        ['Feb 2022', '0', '0', '—'],
        ['Mar 2022', '10', '2', '35'],
    ]);

    const shares = screen.getByRole('table', { name: 'AQI category shares' });
    expect(within(shares).getAllByRole('row').slice(0, 3).map((row) => row.textContent)).toEqual(['Good75%', 'Moderate25%', 'Unhealthy for sensitive groups0%']);
});
