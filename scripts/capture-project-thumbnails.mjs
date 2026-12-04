import { chromium } from 'playwright'
import { mkdir, rename, rm } from 'node:fs/promises'
const targets = {
  'hit-flow': 'https://develop.hit-flow.pages.dev/',
  'md2d': 'https://md2d.pages.dev/ja/',
  'smoke-atlas': 'https://smoke-map.netlify.app/',
  'pad-atras': 'https://pad-atras.netlify.app/',
  'flex-railway-map': 'https://flex-railway-map.netlify.app/',
  'valorant-point-viewer': 'https://valorant-point-viewer.netlify.app/',
  'card-pocket': 'https://card-pocket.netlify.app/'
}
const dir = 'src/assets'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ headless: true })
let failures = 0
try {
  for (const [id, url] of Object.entries(targets)) {
    const context = await browser.newContext({ viewport: {width:1280,height:800}, deviceScaleFactor:2, locale:'ja-JP' })
    const page = await context.newPage()
    const tmp = dir + '/project-' + id + '.tmp.jpg'
    try {
      const response = await page.goto(url, {waitUntil:'domcontentloaded',timeout:45000})
      if (!response?.ok()) throw new Error('HTTP '+response?.status())
      await page.waitForTimeout(3500)
      const title = await page.title()
      if (/site not found|page not found|access denied/i.test(title)) throw new Error(title)
      for (const name of ['拒否','すべて拒否','Reject all','Decline']) {
        const button = page.getByRole('button',{name,exact:true}).first()
        if (await button.isVisible()) await button.click({timeout:2000}).catch(()=>{})
      }
      await page.screenshot({path:tmp,type:'jpeg',quality:82,animations:'disabled',timeout:20000})
      await rename(tmp,dir+'/project-'+id+'.jpg')
      console.log('Captured',id,title)
    } catch (error) { failures++; console.error(id,String(error)); await rm(tmp,{force:true}) }
    finally { await context.close() }
  }
} finally { await browser.close() }
if (failures) console.error(failures+' capture(s) failed; existing assets preserved')
