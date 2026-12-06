import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import projects from './projects.json'
import qr from './project-qr.generated.json'
import { getProjects } from './projects'

const root = path.resolve(__dirname, '../..')
const captureScript = readFileSync(path.join(root, 'scripts/capture-project-thumbnails.mjs'), 'utf8')

describe('projects.json (制作物データの唯一の定義元)', () => {
	it('QRデータは公開URLのある制作物だけを正確に参照する', () => {
		const expected = Object.fromEntries(projects.filter(p => p.url).map(p => [p.id, p.url]))
		expect(Object.fromEntries(Object.entries(qr).map(([id, value]) => [id, value.url]))).toEqual(expected)
	})

	it('共有操作は制作物カードに限定し、プロフィール見出しに置かない', () => {
		const read = (file: string) => readFileSync(path.join(root, file), 'utf8')
		for (const page of ['src/pages/index.astro', 'src/pages/en/index.astro']) expect(read(page)).not.toMatch(/ShareQrButton|ProjectShareActions/)
		const card = read('src/components/ProjectCard.astro')
		expect(card.indexOf('<ProjectShareActions')).toBeGreaterThan(card.indexOf('</Tag>'))
		expect(read('src/components/ProjectShareActions.astro')).toContain('data-project-copy={url}')
	})

	it('id が重複しない', () => {
		const ids = projects.map((p) => p.id)
		expect(new Set(ids).size).toBe(ids.length)
	})

	it('掲載しないと決めた制作物(SRUSA・K-Game・ライカ)が入っていない', () => {
		const text = JSON.stringify(projects.map((p) => [p.id, p.url, p.ja.heading, p.en.heading]))
		expect(text).not.toMatch(/srusa|k-game|raika|ライカ/i)
	})

	it('公開URLのある制作物は撮影手順と撮影済み画像を持つ', () => {
		for (const p of projects.filter((p) => p.url)) {
			expect(p.url, p.id).toMatch(/^https:\/\//)
			expect(captureScript, `${p.id} の撮影手順`).toContain(`${/-/.test(p.id) ? `'${p.id}'` : p.id}:`)
			expect(existsSync(path.join(root, `src/assets/projects/${p.id}.jpg`)), `${p.id}.jpg`).toBe(true)
		}
	})

	it('公開URLの無い制作物は、撮影・リンクできない理由を note に残す', () => {
		for (const p of projects.filter((p) => !p.url)) expect((p as { note?: string }).note, p.id).toBeTruthy()
	})

	it('第三者のポートフォリオは匿名の表示名・リンクなし・提供画像あり', () => {
		for (const [i, id] of ['portfolio-1', 'portfolio-2'].entries()) {
			const p = projects.find((p) => p.id === id)!
			expect(p.url).toBeNull()
			expect(p.ja.heading).toBe(`ポートフォリオ${i + 1}`)
			expect(p.en.heading).toBe(`Portfolio ${i + 1}`)
			expect(existsSync(path.join(root, `src/assets/projects/${id}.jpg`))).toBe(true)
			for (const lang of ['ja', 'en'] as const) {
				const card = getProjects(lang).find((x) => x.id === id)!
				expect(card.href).toBeUndefined()
				expect(card.as).toBe('div')
			}
		}
	})

	it('ja / en で同じ件数・同じ順番・同じ折りたたみ区分になる', () => {
		const ja = getProjects('ja')
		const en = getProjects('en')
		expect(en.map((p) => [p.id, p.collection])).toEqual(ja.map((p) => [p.id, p.collection]))
	})

	it('現在の掲載順と折りたたみ設定を固定する', () => {
		expect(projects.filter((p) => p.collection === 'featured').map((p) => p.id)).toEqual([
			'flex-railway-map',
			'hit-flow',
			'md2d',
			'gallery-portfolio',
			'memorio',
			'music-atlas',
			'game-portfolio',
			'portfolio',
			'portfolio-1',
			'portfolio-2',
			'web-pattern-lab',
			'smoke-atlas',
			'valorant-point-viewer',
			'takus',
			'window-brain',
			'pad-atras',
			'color-recommend',
			'throw-flow-darts'
		])
		expect(projects.filter((p) => p.collection === 'more').map((p) => p.id)).toEqual([
			'lvme',
			'board-game-craft',
			'card-pocket',
			'mahjong-yaku-visualizer',
			'way-point-map'
		])
	})
})
