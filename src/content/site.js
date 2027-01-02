/**
 * Site-wide settings. Set `appStoreUrl` / `playStoreUrl` when each store listing is live; until then the buttons say
 * "Coming soon". Prices come from the app's server, so the numbers live here only, in one place.
 */
export const site = {
    // The public address, with no trailing slash. Canonical links, hreflang, the share image,
    // robots.txt and the sitemap are all built from it. Rebuild after changing it.
    siteUrl: 'https://lumiere.onezcodes.com',
    appStoreUrl: null,
    playStoreUrl: null,
    // Lumière's page on APKPure. Its button joins the launch panel once this is set; null leaves it out.
    apkPureUrl: 'https://apkpure.com/p/com.onezcodes.lumiere',
    // TestFlight public link for /beta/ (https://testflight.apple.com/join/…). Null shows "Opening soon"
    // there and takes the TestFlight button off the launch panel (setting `appStoreUrl` also removes the button).
    testFlightUrl: 'https://testflight.apple.com/join/DuWyRMqN',
    // Android test build for /android-beta/. The APK is too big for the site's static files (Cloudflare
    // serves up to 25 MB each), so it lives elsewhere: paste a direct download link here. Null shows
    // "Opening soon". Update the version and size with each new build.
    // Google Drive direct-download form (https://drive.usercontent.google.com/download?id=<file id>&export=download),
    // not the /file/d/…/view link, which opens Drive's preview page. The file must be shared as
    // "Anyone with the link", or people land on a Google sign-in page.
    androidApkUrl: 'https://lumiere-desk.onezcodes.com/downloads/Lumiere-1.1.15-43.apk',
    androidApkVersion: '1.1.15',
    androidApkSize: '123 MB',
    // The Tarot Desk's AI reading. Cloudflare › Turnstile › Add widget, for this site's address, gives a
    // site key (public: paste it here) and a secret key (never here: `npx wrangler secret put
    // TURNSTILE_SECRET`). Null keeps the AI off and the desk shows its prepared reading.
    turnstileSiteKey: '0x4AAAAAAHBcWk3liVDQIonz',
    // The app versions the demo (/demo/) shows, with their build numbers. Change them with each store release.
    appVersions: { ios: '1.1.1 (52)', android: '1.1.12 (40)' },
    // The Telegram bot that sells credits and Plus (TelegramBot.jsx).
    telegramBotUrl: 'https://t.me/LumiereDeskBot',
    supportEmail: 'lumiere@onezcodes.com',
    privacyUrl: '/privacy/',
    termsUrl: '/terms/',
    poweredByUrl: 'https://onezcodes.com',
};

export const pricing = {
    mmkPerCredit: 100,
    plusDiscountPercent: 5,
    readerSharePercent: 90,
    answerHours: 72,
    giftCardFeePercent: 5,
};
