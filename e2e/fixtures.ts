import { test as base, expect } from '@playwright/test';
import { files } from './data';

const media = 'https://cdn.typedefinc.com/minair/';
const pixel = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

/**
 * Nothing leaves the stack: the CDN is answered from e2e/data.ts and every other host is blocked.
 * A test can replace an entry of `data` to publish new files.
 */
export const test = base.extend<{ data: Record<string, unknown> }>({
    data: [
        async ({ context, baseURL }, use) => {
            const data = { ...files };
            await context.route('**/*', (route) => {
                const url = new URL(route.request().url());
                if (url.origin === baseURL) return route.continue();
                if (!url.href.startsWith(media)) return route.abort();

                const file = url.pathname.replace('/minair/data/', '');
                const headers = { 'access-control-allow-origin': '*' };
                if (url.pathname.startsWith('/minair/data/')) {
                    return file in data ? route.fulfill({ json: data[file], headers }) : route.fulfill({ status: 404, headers });
                }
                // Pictures get one pixel; audio and video stay empty.
                return /\.(png|jpe?g|gif|webp)$/.test(url.pathname)
                    ? route.fulfill({ body: pixel, contentType: 'image/png', headers })
                    : route.fulfill({ body: '', contentType: 'application/octet-stream', headers });
            });

            const errors: string[] = [];
            context.on('page', (page) => page.on('pageerror', (error) => errors.push(error.message)));
            await use(data);
            expect(errors, 'uncaught page errors').toEqual([]);
        },
        { auto: true },
    ],
});

export { expect };
