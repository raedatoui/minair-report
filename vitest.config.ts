import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Unit tests of the website: `pnpm test`. Browser tests live in e2e/ and run in the Docker stack.
export default defineConfig({
    test: {
        root: fileURLToPath(new URL('./apps/web', import.meta.url)),
        environment: 'jsdom',
        include: ['test/**/*.test.{ts,tsx}'],
        setupFiles: ['test/setup.ts'],
        // Timestamps are shown in local time.
        env: { TZ: 'America/New_York' },
    },
});
