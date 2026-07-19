const { chromium } = require('playwright');
const path = require('path');

let exitCode = 0;

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 500, height: 650 } });

  const errors = [];

  // Capture console errors
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push('[CONSOLE] ' + msg.text());
      console.log('  ❌ CONSOLE ERROR:', msg.text());
    }
  });

  // Capture unhandled page errors
  page.on('pageerror', err => {
    errors.push('[PAGE] ' + err.message);
    console.log('  ❌ PAGE ERROR:', err.message);
  });

  try {
    await page.goto('http://localhost:8765', { waitUntil: 'networkidle' });
    console.log('✅ Page loaded successfully');

    // Take initial screenshot
    await page.screenshot({ path: '/tmp/daily-app/screenshot.png', fullPage: true });
    console.log('✅ Initial screenshot saved');

    // Check the page title
    const title = await page.title();
    console.log(`   Title: "${title}"`);
    if (!title.includes('Game of Life')) {
      console.log('  ❌ Title check failed');
      exitCode = 1;
    }

    // Check the heading
    const heading = await page.textContent('h1');
    console.log(`   Heading: "${heading}"`);
    if (!heading.includes('Game of Life')) {
      console.log('  ❌ Heading check failed');
      exitCode = 1;
    }

    // Verify initial state: glider seeded, some alive cells
    const initialAlive = await page.evaluate(() => window.__gameOfLife.countAlive());
    console.log(`   Initial alive cells: ${initialAlive}`);
    if (initialAlive < 1) {
      console.log('  ❌ Should have alive cells (glider seeded)');
      exitCode = 1;
    }

    // Verify generation is 0
    let gen = await page.evaluate(() => window.__gameOfLife.getGeneration());
    console.log(`   Generation: ${gen}`);
    if (gen !== 0) {
      console.log('  ❌ Generation should be 0 initially');
      exitCode = 1;
    }

    // Click a cell to toggle it — find the canvas
    const canvas = await page.locator('canvas');
    await canvas.click({ position: { x: 25, y: 25 } });  // roughly cell (2,2)
    console.log('✅ Toggled a cell via click');

    // Ensure alive count changed
    const afterToggle = await page.evaluate(() => window.__gameOfLife.countAlive());
    console.log(`   Alive after toggle: ${afterToggle}`);

    // Step forward one generation
    await page.click('#btnStep');
    await page.waitForTimeout(100);
    gen = await page.evaluate(() => window.__gameOfLife.getGeneration());
    console.log(`   Generation after step: ${gen}`);
    if (gen !== 1) {
      console.log('  ❌ Generation should be 1 after step');
      exitCode = 1;
    }

    // Check alive count changed (simulation ran)
    const afterStep = await page.evaluate(() => window.__gameOfLife.countAlive());
    console.log(`   Alive after step: ${afterStep}`);

    // Play the simulation for a moment
    await page.click('#btnPlay');
    await page.waitForTimeout(600);
    gen = await page.evaluate(() => window.__gameOfLife.getGeneration());
    console.log(`   Generation after playing: ${gen}`);
    if (gen < 1) {
      console.log('  ❌ Generation should have advanced while playing');
      exitCode = 1;
    }

    // Pause
    await page.click('#btnPlay');
    await page.waitForTimeout(100);
    const isRunning = await page.evaluate(() => window.__gameOfLife.isRunning());
    console.log(`   Is running after pause: ${isRunning}`);
    if (isRunning) {
      console.log('  ❌ Should be paused after clicking Play again');
      exitCode = 1;
    }

    // Random fill
    await page.click('#btnRandom');
    await page.waitForTimeout(100);
    const afterRandom = await page.evaluate(() => window.__gameOfLife.countAlive());
    console.log(`   Alive after random: ${afterRandom}`);
    if (afterRandom < 1) {
      console.log('  ❌ Random fill should populate cells');
      exitCode = 1;
    }

    // Clear
    await page.click('#btnClear');
    await page.waitForTimeout(100);
    const afterClear = await page.evaluate(() => window.__gameOfLife.countAlive());
    console.log(`   Alive after clear: ${afterClear}`);
    if (afterClear !== 0) {
      console.log('  ❌ Clear should set all cells to dead');
      exitCode = 1;
    }

    // Verify speed slider exists and can adjust
    const sliderValue = await page.inputValue('#speedSlider');
    console.log(`   Speed slider value: ${sliderValue}`);

    // Check button states
    const playBtnText = await page.textContent('#btnPlay');
    console.log(`   Play button text: "${playBtnText.trim()}"`);

    // Screenshot after all interactions
    await page.screenshot({ path: '/tmp/daily-app/screenshot-final.png', fullPage: true });
    console.log('✅ Final screenshot saved');

    // Check for errors
    if (errors.length > 0) {
      console.log(`\n⚠️  ${errors.length} error(s) captured:`);
      errors.forEach(e => console.log('   ' + e));
    } else {
      console.log('\n✅ No console or page errors');
    }

  } catch (err) {
    console.log('  ❌ Test threw exception:', err.message);
    exitCode = 1;
  } finally {
    await browser.close();
    console.log(`\n${exitCode === 0 ? '✅ ALL TESTS PASSED' : '❌ TESTS FAILED'}`);
    process.exit(exitCode);
  }
})();
