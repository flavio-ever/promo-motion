// One GPU browser page with an animation loaded. shot(t) returns the PNG of that moment.
// Unstable graphics driver? RENDER_GL=cpu draws without the GPU: slower, same picture.
import { chromium } from 'playwright';
import path from 'node:path';
export async function openPage(html) {
  const browser = await chromium.launch({
    args:
      process.env.RENDER_GL === 'cpu'
        ? ['--disable-gpu']
        : ['--use-gl=angle', '--use-angle=gl', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'],
  });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  let fail;
  const broken = new Promise((_, no) => {
    fail = no;
  });
  broken.catch(() => {});
  page.on('pageerror', (e) => {
    console.error('[page]', e.message);
    process.exitCode = 1;
    fail(e);
  }); // a scene with an error stops here, not after the timeout
  await page.goto('file://' + path.resolve(html));
  try {
    await Promise.race([page.waitForFunction('window.READY === true', null, { timeout: 45000 }), broken]);
  } catch (e) {
    await browser.close();
    throw e;
  }
  const cdp = await page.context().newCDPSession(page);
  return {
    page,
    close: () => browser.close(),
    async shot(t) {
      await page.evaluate((x) => window.seek(x), t);
      // Chromium now and then refuses a capture while another program (an emulator) shares the GPU; asking again works.
      for (let n = 1; ; n++) {
        try {
          return Buffer.from(
            (await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true })).data,
            'base64',
          );
        } catch (e) {
          if (n === 8) throw e;
          await new Promise((r) => setTimeout(r, 50 * n));
        }
      }
    },
  };
}
