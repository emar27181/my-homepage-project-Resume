// 制作物カード用スクリーンショットを、実際にサイトを操作して撮影する。
//
//   node scripts/capture-project-thumbnails.mjs                 # 撮影対象すべて
//   node scripts/capture-project-thumbnails.mjs hit-flow md2d   # 指定IDだけ
//   SCALE=1 OUT=/tmp/shots node scripts/capture-project-thumbnails.mjs md2d  # 下見用(1280x800 PNG)
//
// 撮影対象のIDと公開URLは src/data/projects.json(制作物データの唯一の定義元)から読む。
// ここに書くのは「どの画面まで操作してから撮るか」だけ。
// 出力: src/assets/projects/<id>.jpg (2560x1600 = 1280x800 @2x, JPEG 品質82)
import { createRequire } from 'node:module'
import { mkdir, readFile, rename, rm } from 'node:fs/promises'
// CJS解決にすると、ローカルの npm install --no-save でも共有インストール(NODE_PATH)でも同じように見つかる
const { chromium } = createRequire(import.meta.url)('playwright')

const projects = JSON.parse(await readFile(new URL('../src/data/projects.json', import.meta.url), 'utf8'))
const OUT = process.env.OUT || 'src/assets/projects'
const SCALE = Number(process.env.SCALE || 2)
const VIEWPORT = { width: 1280, height: 800 }
const JPEG_QUALITY = 82

const wait = (page, ms) => page.waitForTimeout(ms)
/** 見えていればクリックする(Cookie・同意バナーなど、出ないこともあるもの用) */
const clickIfVisible = async (locator, ms = 800) => {
	const target = locator.first()
	if (await target.isVisible().catch(() => false)) {
		await target.click({ timeout: 3000 }).catch(() => {})
		await target.page().waitForTimeout(ms)
	}
}

// 各サイトで「最もよく使う画面／魅力が伝わる画面」まで実際に操作する手順。
// page は url を開いた直後の状態で渡される。
const flows = {
	// FPSの実プレイ画面。射撃場ステージで1発撃ち、武器・クロスヘア・ステージが見える状態。
	'hit-flow': async (page) => {
		await wait(page, 4000)
		await clickIfVisible(page.getByText('スキップして標準で始める'), 3000)
		// 性能表示(FPSカウンタ)を消し、クロスヘアを背景に埋もれない色にする(どちらもアプリの設定画面の操作)
		await page.getByRole('button', { name: '設定' }).click()
		await wait(page, 1500)
		const diagnostics = page.getByTestId('diagnostics-toggle')
		if ((await diagnostics.getAttribute('aria-checked')) === 'true') await diagnostics.click()
		await page.locator('button', { hasText: /^クロスヘア$/ }).first().click()
		await wait(page, 800)
		await page.locator('select').first().selectOption({ label: 'Cyan' })
		await page.getByRole('button', { name: 'ロビーへ戻る' }).click()
		await wait(page, 1500)
		await page.locator('button', { hasText: /indoor firing range/i }).first().click()
		await wait(page, 1000)
		await page.getByRole('button', { name: 'プレイ' }).click()
		await wait(page, 15000)
		await page.mouse.click(VIEWPORT.width / 2, VIEWPORT.height / 2)
		await wait(page, 3000)
	},
	// 資料(テンプレート)を入れてスライドを生成した編集画面。
	md2d: async (page) => {
		await wait(page, 3000)
		await clickIfVisible(page.getByRole('button', { name: '許可しない' }))
		await page.getByRole('button', { name: /提案・売り込み/ }).first().click()
		await wait(page, 2500)
		// 「新しく作る」画面でテンプレート「MD2Dの紹介」(中身の入った資料)を選ぶ
		await page.getByText('MD2Dの紹介', { exact: true }).click()
		await wait(page, 3000)
		// 生成したスライドにデザイン(テーマ・配色)を当てる画面
		await page.getByRole('tab', { name: 'デザイン', exact: true }).first().click()
		await wait(page, 2000)
		await clickIfVisible(page.getByRole('button', { name: 'プレビューを作成' }), 3000)
	},
	// 2軸の散布図で曲を探す楽曲マップ。
	'music-atlas': async (page) => {
		await wait(page, 3000)
		await clickIfVisible(page.getByRole('button', { name: 'はじめる' }))
		await page.getByRole('link', { name: /楽曲マップを見る/ }).click()
		await wait(page, 5000)
		await page.mouse.wheel(0, 160)
		await wait(page, 1500)
	},
	// 知識ネットワーク(公開エンティティのみが配信される)。レイアウト計算の完了を待つ。
	memorio: async (page) => {
		// 計算中の表示はcanvas描画でDOMに出ないため、計算後に出る詳細パネルの案内文で完了を判定する
		await page.getByText('ノードを選択すると詳細が表示されます').waitFor({ timeout: 240000 })
		await page.locator('button', { hasText: /^Dark$/ }).first().click()
		await page.locator('button', { hasText: /^ジャンル$/ }).first().click()
		// クリックで左パネルがスクロールするので先頭(タイトル・ノード数)に戻す
		await page.locator('button', { hasText: /^ジャンル$/ }).first().evaluate((button) => {
			for (let el = button.parentElement; el; el = el.parentElement) el.scrollTop = 0
		})
		await wait(page, 4000)
	},
	// マップ上に定点ピンを表示した状態。1280x800 ではマップ枠が約100pxしか取れない
	// レイアウトのため、CSS 1600x1000 @1.6倍で撮る(出力は同じ 2560x1600)。
	'valorant-point-viewer': {
		viewport: { width: 1600, height: 1000 },
		run: async (page) => {
			await wait(page, 5000)
			await page.evaluate(() => {
				const content = document.querySelector('.v2-content')
				content.scrollTop = content.scrollHeight
				const map = document.querySelector('.v2-map-scroll')
				map.scrollTop = (map.scrollHeight - map.clientHeight) / 2
			})
			await wait(page, 1500)
		}
	},
	// モンスター図鑑(サンプルデータ)をアイコン表示。
	'pad-atras': async (page) => {
		await wait(page, 3000)
		await clickIfVisible(page.getByRole('button', { name: '全キャラを読み込む' }), 4000)
		await clickIfVisible(page.getByRole('button', { name: 'アイコン' }), 2000)
	},
	'smoke-atlas': async (page) => {
		await wait(page, 6000)
	},
	// Cookieバナーを閉じ、東京→新宿の経路(6路線)を各駅の到着予定時刻つきで表示した路線図。
	'flex-railway-map': async (page) => {
		await wait(page, 4000)
		await clickIfVisible(page.getByRole('button', { name: '必要なもののみ' }))
		// 駅名の入力欄は選択済みになるとプレースホルダーが消えるので、未入力の欄を順に使う
		for (const station of ['東京', '新宿']) {
			await page.getByPlaceholder('駅/住所').first().fill(station)
			await wait(page, 1200)
			await page.locator('body > div > div', { hasText: new RegExp(`^${station}$`) }).first().click()
			await wait(page, 1500)
		}
		await page.evaluate(() => document.activeElement?.blur())
		await wait(page, 1500)
	},
	// サンプルのオセロをCPU相手に数手打った対局画面。
	'board-game-craft': async (page) => {
		await wait(page, 3000)
		await page.getByText('クラシックオセロ', { exact: true }).locator('xpath=ancestor::*[.//a[normalize-space()="遊ぶ"]][1]').getByRole('link', { name: '遊ぶ', exact: true }).click()
		await wait(page, 2500)
		await page.getByRole('button', { name: 'CPU対戦' }).click()
		for (let move = 0; move < 6; move++) {
			const legal = page.locator('button[class*="bg-board-cell-legal"]')
			const count = await legal.count()
			if (!count) break
			await legal.nth(Math.floor(count / 2)).click()
			await wait(page, 2000)
		}
		await page.locator('button[class*="bg-board-cell"]').nth(36).evaluate((cell) => cell.scrollIntoView({ block: 'center' }))
		await wait(page, 1000)
	},
	// トレーニングの回数をタップで計測している画面。
	lvme: async (page) => {
		await wait(page, 3000)
		await page.getByRole('button', { name: '開始' }).click()
		for (let i = 0; i < 7; i++) {
			await page.getByText('+1', { exact: true }).click()
			await wait(page, 350)
		}
		await wait(page, 1500)
	},
	'card-pocket': async (page) => {
		await wait(page, 3000)
	},
	// 役を選んで牌の組み合わせを表示した状態。
	'mahjong-yaku-visualizer': async (page) => {
		await wait(page, 2500)
		await page.locator('select').first().selectOption({ index: 10 })
		await wait(page, 2000)
	},
	// 地図タイル(CARTO)が「API KEY REQUIRED」になるサイト側の不具合があり、どのマップスタイルでも出る。
	// ピンが最も読みやすいナイトモードで撮る。
	'way-point-map': async (page) => {
		await wait(page, 4000)
		await page.locator('select').nth(1).selectOption({ label: 'ナイトモード' })
		await wait(page, 4000)
	},
	'gallery-portfolio': async (page) => {
		await wait(page, 5000)
	},
	// プレイ実績(STATS)の画面。
	'game-portfolio': async (page) => {
		await wait(page, 3000)
		await page.getByRole('link', { name: 'STATS' }).click()
		await wait(page, 3000)
	},
	// 制作物一覧(連絡先などのプロフィール欄を写さない)。
	portfolio: async (page) => {
		await wait(page, 3000)
		await page.locator('#projects').scrollIntoViewIfNeeded()
		await page.evaluate(() => window.scrollBy(0, -80))
		await wait(page, 2000)
	},
	// 初期設定(各欄にはアプリが表示する入力例をそのまま入れる)を終えたホーム画面。
	takus: async (page) => {
		await wait(page, 3000)
		await page.getByRole('button', { name: 'はじめる' }).click()
		await wait(page, 1500)
		for (let step = 0; step < 8; step++) {
			const inputs = page.locator('input:visible')
			for (let i = 0; i < (await inputs.count()); i++) {
				const input = inputs.nth(i)
				if (!(await input.inputValue().catch(() => 'x'))) await input.fill((await input.getAttribute('placeholder')) || '1')
			}
			await clickIfVisible(page.getByRole('button', { name: /自分で税率を設定する/ }))
			const next = page.getByRole('button', { name: /^(次へ|登山をはじめる)$/ })
			if (!(await next.isVisible().catch(() => false))) break
			await next.click()
			await wait(page, 1500)
		}
		await wait(page, 3000)
	},
	'window-brain': async (page) => {
		await wait(page, 6000)
	},
	'color-recommend': async (page) => {
		await wait(page, 5000)
	},
	// ゲームを開始し、数投入力した試合画面。
	'throw-flow-darts': async (page) => {
		await wait(page, 3000)
		await page.getByRole('button', { name: 'START GAME' }).click()
		await wait(page, 2500)
		const mark = async (label, times) => {
			for (let i = 0; i < times; i++) await page.getByRole('button', { name: new RegExp(`^${label} \\d+マーク$`) }).click()
		}
		const endTurn = async () => {
			await page.getByRole('button', { name: 'END TURN' }).click()
			await wait(page, 1500)
		}
		await mark('P1 20', 3)
		await endTurn()
		await mark('P2 19', 2)
		await mark('P2 BULL', 1)
		await endTurn()
		await mark('P1 18', 2)
		await mark('P1 17', 1)
		await wait(page, 1500)
	}
}

const ids = process.argv.slice(2)
const targets = projects.filter((p) => p.url && flows[p.id] && (!ids.length || ids.includes(p.id)))
for (const id of ids) if (!targets.some((p) => p.id === id)) console.error(`skip ${id}: no url or no flow`)

await mkdir(OUT, { recursive: true })
const browser = await chromium.launch({
	// WebGL(Three.js等)をGPUの無い環境でも描画させる
	args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
})
let failures = 0
try {
	await Promise.all(
		targets.map(async ({ id, url }) => {
			const flow = typeof flows[id] === 'function' ? { run: flows[id] } : flows[id]
			const viewport = flow.viewport || VIEWPORT
			// 出力の画素数はどのサイトでも VIEWPORT x SCALE(既定 2560x1600)に揃える
			const deviceScaleFactor = (VIEWPORT.width * SCALE) / viewport.width
			const context = await browser.newContext({ viewport, deviceScaleFactor, locale: 'ja-JP', timezoneId: 'Asia/Tokyo' })
			const page = await context.newPage()
			const ext = SCALE === 2 ? 'jpg' : 'png'
			const file = `${OUT}/${id}.${ext}`
			const tmp = `${OUT}/${id}.tmp.${ext}`
			try {
				const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 })
				if (!response?.ok()) throw new Error('HTTP ' + response?.status())
				await flow.run(page)
				await page.screenshot(ext === 'jpg' ? { path: tmp, type: 'jpeg', quality: JPEG_QUALITY } : { path: tmp })
				await rename(tmp, file)
				console.log('captured', id, file)
			} catch (error) {
				failures++
				console.error('FAILED', id, String(error).split('\n')[0])
				await page.screenshot({ path: `${OUT}/${id}.failed.png` }).catch(() => {})
				await rm(tmp, { force: true })
			} finally {
				await context.close()
			}
		})
	)
} finally {
	await browser.close()
}
if (failures) {
	console.error(`${failures} capture(s) failed; existing images were kept`)
	process.exitCode = 1
}
