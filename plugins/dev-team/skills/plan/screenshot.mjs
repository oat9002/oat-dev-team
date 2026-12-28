#!/usr/bin/env node
// Usage: node screenshot.mjs <mock.html> <picture.png> [width] [height]
// Takes a picture of a mock with an installed Chrome, Chromium or Edge.
// Set CHROME_PATH if the browser isn't found.
import { spawnSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [html, png, width = "520", height = "800"] = process.argv.slice(2);
if (!html || !png) {
    console.error("Usage: node screenshot.mjs <mock.html> <picture.png> [width] [height]");
    process.exit(1);
}
const browsers = [
    process.env.CHROME_PATH,
    "/opt/pw-browsers/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
];
const browser = browsers.find((file) => file && existsSync(file));
if (!browser) {
    console.error("No Chrome, Chromium or Edge found. Set CHROME_PATH.");
    process.exit(1);
}
rmSync(png, { force: true });
const args = [
    "--headless",
    "--hide-scrollbars",
    "--force-device-scale-factor=2",
    `--window-size=${width},${height}`,
    `--screenshot=${path.resolve(png)}`,
    pathToFileURL(path.resolve(html)).href,
];
// Chrome can't use its sandbox as root, which is how cloud containers run.
if (process.getuid?.() === 0) args.unshift("--no-sandbox");
const run = spawnSync(browser, args, { encoding: "utf8", timeout: 60000 });
if (!existsSync(png)) {
    console.error(`The browser made no picture.\n${run.stderr ?? run.error}`);
    process.exit(1);
}
console.log(`Wrote ${png}`);
