import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import Current from '../src/components/current';
import { classes } from '../src/styles';
import { type CurrentDataFrame, type StatItem, statLabels } from '../src/types';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

const stat = (aqi: number, catIdx: number): StatItem => ({ value: aqi, aqi, cat: '', catIdx });

const reading: CurrentDataFrame = {
    id: 1,
    humidity: 47,
    temperature: 68,
    pressure: 29.9212,
    timestamp: 1_700_000_000,
    pm10: 1,
    pm25: 2,
    pm100: 3,
    umCount03: 4,
    umCount05: 5,
    umCount10: 6,
    umCount25: 7,
    umCount50: 8,
    umCount100: 9,
    aqi25: 112,
    aqiCat25: 'Unhealthy for Sensitive Groups',
    aqiIdx25: 2,
    aqi100: 33,
    aqiCat100: 'Good',
    aqiIdx100: 0,
    stats: {
        pm2510Minute: stat(161, 3),
        pm2530Minute: stat(62, 1),
        pm2560Minute: stat(63, 1),
        pm256Hour: stat(64, 1),
        pm2524Hour: stat(21, 0),
        pm251Week: stat(22, 0),
    },
};

const trends = { aqi25: 0.456, aqi100: 1, temperature: 0.5, pressure: 0, humidity: 0.004 };

it('shows the reading, colours each average by its category and rounds the trends to percentages', () => {
    render(<Current classes={classes} useWhite={false} dataFrame={reading} trendsFrame={{ day: trends, week: { ...trends, aqi25: 0.9 } }} />);

    const averages = screen.getAllByRole('listitem');
    expect(averages).toHaveLength(statLabels.length);
    expect(averages[0]?.textContent).toBe('10 min161');
    expect(averages[0]?.classList).toContain(classes.redFull);
    expect(averages[5]?.textContent).toBe('1 week22');
    expect(averages[5]?.classList).toContain(classes.lightGreenFull);

    const row = screen.getByRole('row', { name: /AQI 2\.5 < 50/ });
    expect(within(row).getAllByRole('cell').map((cell) => cell.textContent)).toEqual(['AQI 2.5 < 50', '46%', '90%']);
    expect(screen.getByRole('heading', { name: '29.92 hg' })).toBeTruthy();
});
