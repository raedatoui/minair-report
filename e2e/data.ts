// Invented stand-ins for what the Raspberry Pi and the analysis upload to the CDN.
export const current = (aqi25: number, timestamp: number) => ({
    id: 1,
    humidity: 47,
    temperature: 68,
    pressure: 29.9212,
    timestamp,
    pm10: 11,
    pm25: 12,
    pm100: 13,
    umCount03: 14,
    umCount05: 15,
    umCount10: 16,
    umCount25: 17,
    umCount50: 18,
    umCount100: 19,
    aqi25,
    aqiCat25: 'Good',
    aqiIdx25: 0,
    aqi100: 33,
    aqiCat100: 'Good',
    aqiIdx100: 0,
    stats: Object.fromEntries(
        ['pm2510Minute', 'pm2530Minute', 'pm2560Minute', 'pm256Hour', 'pm2524Hour', 'pm251Week'].map((key, index) => [
            key,
            { value: index, aqi: 20 + index, cat: 'Good', catIdx: 0 },
        ])
    ),
});

export const readingTime = Date.UTC(2026, 0, 15, 17, 5, 9) / 1000;

export const series = [0, 1, 2].map((index) => current(30 + index, readingTime + index * 60));

export const trends = { aqi25: 0.91, aqi100: 0.82, temperature: 0.73, pressure: 0.64, humidity: 0.55 };

export const songs = [
    { title: 'Invented Song One', lyrics: '<p>first invented line</p>', filename: 'one.mp3', trackNumber: 1, icon: 'jingle.png' },
    { title: 'Invented Song Two', lyrics: '<p>second invented line</p>', filename: 'two.mp3', trackNumber: 2, icon: 'jingle.png' },
];

export const fiction = [{ chapter: 'Invented Chapter', story: '<p>An invented story about clean air.</p>' }];

export const media = [
    { id: 1, file: 'meme.png', type: 'image', submittedBy: 'Example Fan', order: 1, poster: '' },
    { id: 2, file: 'clip.mp4', type: 'video', submittedBy: 'Another Fan', order: 2, poster: 'poster.png' },
];

const reading = { id: '7', timestamp: readingTime, recorded_at: '2026-01-15 12:05:09-05', aqi_2_5: 420, aqi_10_0: 90 };
const readingRow = { ...reading, pm_2_5: 1, pm_10_0: 2, temperature: 68, humidity: 47 };

export const report = {
    source: 'invented.csv',
    generated: '2026-01-31T00:00:00Z',
    timezone: 'America/New_York',
    spike_threshold: 150,
    totals: {
        readings: 1234,
        days_observed: 12,
        aqi_2_5_count: 1234,
        aqi_2_5_mean: 41.5,
        aqi_2_5_max: 420,
        aqi_2_5_median: 38,
        aqi_2_5_p95: 120,
        spike_readings: 1,
    },
    quality: { source_rows: 1234, invalid_timestamps: 0, undated_420: 0, total_420: 1 },
    metrics: [{ metric: 'aqi_2_5', label: 'PM2.5 AQI', unit: 'AQI', count: 1234, mean: 41.5, min: 0, max: 420 }],
    monthly: [
        { month: '2026-01', readings: 1234, days_observed: 12, spike_readings: 1, matches_420: 1, aqi_2_5_mean: 41.5, aqi_2_5_max: 420 },
    ],
    categories: [{ band: 0, readings: 1234 }],
    spikes: [readingRow],
};

/** Files under https://cdn.typedefinc.com/minair/data/. */
export const files: Record<string, unknown> = {
    'current.json': current(42, readingTime),
    '24htrends.json': trends,
    '1weektrends.json': trends,
    'songs.json': songs,
    'erotic-fiction.json': fiction,
    'media.json': media,
    '1hour.json': series,
    '6hour.json': series,
    '12hour.json': series,
    '24hour.json': series,
    '1week.json': series,
    'history/summary.json': report,
    'history/spikes/index.json': [{ aqi: 420, count: 1, path: 'spikes/aqi-420.0' }],
    'history/spikes/aqi-420.0/page-1.json': { rows: [readingRow] },
    'history/420/page-1.json': { page: 1, pages: 1, total: 1, timezone: 'America/New_York', rows: [readingRow] },
};
