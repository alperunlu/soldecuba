# Submission checklist — Sol de Cuba 1.0.0

## 1. Privacy policy URLs
Already hosted by you, outside this repo:

    English : https://alperunlu.github.io/soldecuba_en.html
    Turkish : https://alperunlu.github.io/soldecuba_tr.html

Open both in a browser before each submission. A privacy URL that 404s during
review is a real rejection cause, and it is the one thing here that can break
without anyone touching the app.

Check that the wording still matches what the app actually does, because that
is verifiable from the binary: no data collected, no analytics, no ads, no
third-party SDKs, no network requests at all, and progress kept only in local
storage on the device.

## 2. Build and ship
    npx eas-cli build   --platform ios --profile production
    npx eas-cli submit  --platform ios --profile production --latest

`submit` does not consume a build credit, and the binary that goes to
TestFlight is the same one that goes to review, so there is no need to
rebuild after testing.

## 3. Test on a real device before submitting for review
Two things can only be confirmed on hardware:
- **Turkish.** Set the phone's language to Turkish and launch. The whole UI
  should be Turkish, and the dock should read GÜNEŞ / RÜZGÂR / BİYOGAZ with
  their accents. The language comes from the OS through App.tsx, and the
  simulator does not always report the same locale a real phone does.
- **Launch.** The splash should hold until the island appears, with no dark
  flash and no blank screen.

## 4. App Store Connect — what to enter
Listing copy: `store/listing-en.md` and `store/listing-tr.md`
Screenshots : `store/screenshots/` — `en_*` under English, `tr_*` under Turkish
              6.9" → the 1290x2796 files (`*_6.9_*`)
              6.5" → the 1242x2688 files (`*_6.5_*`)
              Upload in the numbered order; 1-menu first.
No iPad screenshots are needed: `supportsTablet` is false.

Localisations: add Turkish as a second App Store localisation. The binary
already declares `CFBundleLocalizations: ["en","tr"]`.

## 5. App Privacy questionnaire
Answer **"No, we do not collect data from this app."** That is accurate and
verified: the app makes zero network requests, has no analytics, no ads and
no third-party SDKs. Progress lives in local storage on the device.

That single answer completes the section — no data types to declare.

## 6. Export compliance
Already answered by `ITSAppUsesNonExemptEncryption: false` in `app.json`, so
the question will not be asked again at upload.

## 7. Age rating
4+. No violence, no user-generated content, no web browsing, no gambling.
The events mention a fuel deal and a bank loan; neither is a rating factor.

## 8. Review notes (optional but helps)
> Sol de Cuba is a fully offline single-player game. There is no account, no
> login and no network access, so there are no demo credentials. The game
> starts from the main menu; tap "Start the campaign" to play. The app is
> available in English and Turkish and follows the device language.

## Verified before this hand-off
- Production bundle exported and inspected: `registerRootComponent` present,
  game content and Turkish strings present, no font CDN, no debug hooks.
- `node_modules/expo/AppEntry.js` exists and registers the root component.
- expo-doctor 19/21 (the two failures are this sandbox's blocked network).
- Zero network requests at runtime, on three device widths.
- Turkish layout does not overflow on the smallest supported phone.
- `assets/gameHtml.js` is in sync with `assets/game.html` — this is the file
  the app actually bundles, and it is hand-synced, so re-check it after any
  future edit to the game.
