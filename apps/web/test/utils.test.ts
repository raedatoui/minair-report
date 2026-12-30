import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchData } from '../src/utils/fetch-data';
import { timestampToDate } from '../src/utils/highcharts-timestamp';

afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
});

describe('fetchData', () => {
    it('returns the JSON body and passes the abort signal on', async () => {
        const request = vi.fn().mockResolvedValue(new Response('[{"aqi25":12}]'));
        vi.stubGlobal('fetch', request);
        const { signal } = new AbortController();

        await expect(fetchData('https://example.com/current.json', signal)).resolves.toEqual([{ aqi25: 12 }]);
        expect(request).toHaveBeenCalledWith('https://example.com/current.json', { signal });
    });

    it('rejects an error status instead of reading its body', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 404 })));

        await expect(fetchData('https://example.com/missing.json')).rejects.toThrow('Request failed (404): https://example.com/missing.json');
    });
});

describe('timestampToDate', () => {
    it('formats Unix seconds in local time', () => {
        // The offset is taken from the current date, so "now" is in the same season as the reading.
        vi.useFakeTimers({ now: new Date('2023-01-20T12:00:00Z') });

        expect(timestampToDate('%m/%d/%Y %I:%M:%S %p', Date.UTC(2023, 0, 15, 17, 5, 9) / 1000)).toBe('01/15/2023 12:05:09 PM');
    });
});
