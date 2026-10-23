/**
 * Appium (XCUITest) end-to-end check of the scroll-driven status bar.
 *
 * For each scenario it asserts two things:
 *   1. the in-app probe (`status-bar-probe`) reports the expected bar style
 *   2. the *real* status bar pixels in a device screenshot match: background
 *      hue (brand indigo vs. white) and the colour of the clock digits
 *      (light vs. dark) — i.e. the icons are actually visible.
 *
 * Usage:
 *   npm run e2e:server            # terminal 1 — local Appium on :4723
 *   UDID=<device-or-sim> APP=<path/to/NeuralAtlas.app> npm run e2e:ios
 *
 * Real devices additionally need XCODE_ORG_ID (team id) so WebDriverAgent
 * can be signed; see README.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import { remote } from 'webdriverio';

const here = path.dirname(fileURLToPath(import.meta.url));
const ARTIFACTS = path.join(here, 'artifacts');
fs.mkdirSync(ARTIFACTS, { recursive: true });

const { UDID, APP, BUNDLE_ID = 'com.samshervin.neuralatlas', XCODE_ORG_ID } = process.env;
if (!UDID) {
  console.error('Set UDID to a simulator or device id (xcrun xctrace list devices).');
  process.exit(2);
}

const capabilities = {
  platformName: 'iOS',
  'appium:automationName': 'XCUITest',
  'appium:udid': UDID,
  'appium:newCommandTimeout': 240,
  'appium:wdaLaunchTimeout': 240000,
  'appium:showXcodeLog': false,
  ...(APP ? { 'appium:app': path.resolve(APP) } : { 'appium:bundleId': BUNDLE_ID }),
  ...(XCODE_ORG_ID
    ? {
        'appium:xcodeOrgId': XCODE_ORG_ID,
        'appium:xcodeSigningId': 'Apple Development',
        'appium:updatedWDABundleId': `${BUNDLE_ID}.wda`,
        'appium:allowProvisioningDeviceRegistration': true,
      }
    : {}),
};

// ─────────────────────────── pixel analysis ───────────────────────────

const lum = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** Analyse the status-bar strip of a PNG screenshot. */
function analyseStatusBar(png, statusBarPx) {
  const { width, data } = png;
  const h = Math.max(8, Math.round(statusBarPx));
  const bucket = new Map();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
      bucket.set(key, (bucket.get(key) ?? 0) + 1);
    }
  }
  // Background = most common (quantised) colour in the strip.
  const [mode] = [...bucket.entries()].sort((a, b) => b[1] - a[1])[0];
  const bg = { r: ((mode >> 8) & 15) * 16 + 8, g: ((mode >> 4) & 15) * 16 + 8, b: (mode & 15) * 16 + 8 };

  // The clock sits in the left ~28% of the bar, clear of the Dynamic Island.
  // Count pixels clearly lighter / darker than the background: the glyphs.
  // (Absolute thresholds don't work — the brand indigo is itself "dark".)
  const bgLum = lum(bg.r, bg.g, bg.b);
  let bright = 0;
  let dark = 0;
  const x0 = Math.round(width * 0.06);
  const x1 = Math.round(width * 0.28);
  for (let y = 0; y < h; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * width + x) * 4;
      const l = lum(data[i], data[i + 1], data[i + 2]);
      if (l > bgLum + 90) bright++;
      if (l < bgLum - 90) dark++;
    }
  }
  return { bg, brightClockPx: bright, darkClockPx: dark };
}

const isBrandBackground = ({ r, g, b }) => b > 180 && b - r > 60 && b - g > 80;
const isWhiteBackground = ({ r, g, b }) => r > 235 && g > 235 && b > 235;

// ─────────────────────────── helpers ───────────────────────────

let step = 0;
const results = [];
function check(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(`${ok ? '✅' : '❌'} ${name}${detail ? `  — ${detail}` : ''}`);
}

async function snap(driver, label, statusBarPx) {
  const b64 = await driver.takeScreenshot();
  const buf = Buffer.from(b64, 'base64');
  const file = path.join(ARTIFACTS, `${String(++step).padStart(2, '0')}-${label}.png`);
  fs.writeFileSync(file, buf);
  return analyseStatusBar(PNG.sync.read(buf), statusBarPx);
}

async function probeStyle(driver) {
  const el = await driver.$('~status-bar-probe');
  await el.waitForExist({ timeout: 15000 });
  return el.getAttribute('label');
}

async function waitForProbe(driver, expected) {
  await driver.waitUntil(async () => (await probeStyle(driver)) === expected, {
    timeout: 8000,
    timeoutMsg: `status bar probe never became ${expected}`,
  });
  // Let the animated bar-style transition and scrim fade settle.
  await driver.pause(700);
}

async function swipe(driver, { from, to, duration = 450 }) {
  const { width, height } = await driver.getWindowSize();
  await driver
    .action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: Math.round(width / 2), y: Math.round(height * from) })
    .down()
    .pause(60)
    .move({ duration, x: Math.round(width / 2), y: Math.round(height * to) })
    .up()
    .perform();
  await driver.pause(500);
}

const scrollDown = d => swipe(d, { from: 0.78, to: 0.3 });
const scrollUp = d => swipe(d, { from: 0.25, to: 0.85, duration: 250 });

async function expectHeroState(driver, label, statusBarPx) {
  await waitForProbe(driver, 'status-bar:light-content');
  check(`${label}: probe reports light-content`, true);
  const a = await snap(driver, `${label}-hero`, statusBarPx);
  check(`${label}: status bar background is the theme colour`, isBrandBackground(a.bg), JSON.stringify(a.bg));
  check(`${label}: clock/icons render light (visible on theme)`, a.brightClockPx > 40 && a.brightClockPx > a.darkClockPx, `bright=${a.brightClockPx} dark=${a.darkClockPx}`);
}

async function expectChromeState(driver, label, statusBarPx) {
  await waitForProbe(driver, 'status-bar:dark-content');
  check(`${label}: probe reports dark-content`, true);
  const a = await snap(driver, `${label}-scrolled`, statusBarPx);
  check(`${label}: status bar background turned white`, isWhiteBackground(a.bg), JSON.stringify(a.bg));
  check(`${label}: clock/icons render dark (visible on white)`, a.darkClockPx > 40 && a.darkClockPx > a.brightClockPx, `dark=${a.darkClockPx} bright=${a.brightClockPx}`);
}

// ─────────────────────────── scenario ───────────────────────────

const driver = await remote({
  hostname: process.env.APPIUM_HOST ?? '127.0.0.1',
  port: Number(process.env.APPIUM_PORT ?? 4723),
  logLevel: 'warn',
  connectionRetryTimeout: 300000,
  capabilities,
});

try {
  const info = await driver.execute('mobile: deviceScreenInfo').catch(() => null);
  const scale = info?.scale ?? 3;
  const statusBarPx = (info?.statusBarSize?.height ?? 54) * scale;
  console.log(`Device scale ${scale}x, status bar ${statusBarPx}px tall`);

  await (await driver.$('~home-scroll')).waitForDisplayed({ timeout: 60000 });
  await driver.pause(1500); // entrance animations

  // 1. Home at rest → theme-coloured status bar with light icons.
  await expectHeroState(driver, 'home', statusBarPx);

  // 2. Scroll down → white status bar with dark icons.
  await scrollDown(driver);
  await scrollDown(driver);
  await expectChromeState(driver, 'home', statusBarPx);

  // 3. Scroll back to the top → back to the theme.
  for (let i = 0; i < 4; i++) await scrollUp(driver);
  await expectHeroState(driver, 'home-return', statusBarPx);

  // 4. Topic screen: its hero uses the topic tint, same behaviour on scroll.
  await (await driver.$('~continue-card')).click();
  await (await driver.$('~topic-scroll')).waitForDisplayed({ timeout: 15000 });
  await driver.pause(1200);
  await expectHeroState(driver, 'topic', statusBarPx);
  await scrollDown(driver);
  await scrollDown(driver);
  await expectChromeState(driver, 'topic', statusBarPx);

  // 5. Back to home (still at top) → home re-asserts its own light style.
  await swipe(driver, { from: 0.5, to: 0.5 }); // settle momentum
  const back = await driver.$$('~Back');
  await back[0].click();
  await driver.pause(1200);
  await expectHeroState(driver, 'home-after-back', statusBarPx);
} catch (err) {
  check('scenario completed', false, err.message.split('\n')[0]);
  await snap(driver, 'failure', 0).catch(() => {});
} finally {
  await driver.deleteSession();
}

const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed. Screenshots: ${ARTIFACTS}`);
process.exit(failed.length ? 1 : 0);
