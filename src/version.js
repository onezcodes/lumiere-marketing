/* global __SITE_VERSION__ */
// Every build gets its own version, always higher than the last (vite.config.js). It goes on the address of each
// picture, sound, font and card text, so after a deploy browsers fetch them again instead of using kept copies.
// Empty in dev and in scripts/prerender.mjs, which stamps the finished pages itself.
export const VERSION = typeof __SITE_VERSION__ === 'undefined' ? '' : __SITE_VERSION__;

/** The address of a file in `public`, with this build's version. Use it for every one, or a change can stay unseen for a week. */
export const asset = (path) => (VERSION ? `${path}?v=${VERSION}` : path);

const FILES = /(?<=["'(\s,])\/(?:brand|demo-art|fonts|lumi|screens|sounds|tarot|wallpapers|zodiac)\/[\w./-]+\.\w+(?=["')\s,])/g;

/** The same for the addresses written out in finished HTML or CSS. Those with a version already are left alone. */
export const stamp = (text, version) => text.replace(FILES, (path) => `${path}?v=${version}`);
