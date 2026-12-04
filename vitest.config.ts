import path from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
	test: {
		include: ['src/**/*.test.ts']
	},
	resolve: {
		alias: {
			// tsconfig.json の paths と同じ解決にする(v2 のデータが @/site-config を読むため)
			'@/site-config': path.resolve(__dirname, 'src/site.config.ts'),
			'@/v2': path.resolve(__dirname, 'src/v2'),
			'@/v3': path.resolve(__dirname, 'src/v3')
		}
	}
})
