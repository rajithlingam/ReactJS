# Rajithlingam Anbumani | Digital marketing portfolio

[Open the interactive portfolio](https://rajithlingam-pro.web.app/) · [Open the 2D version](https://rajithlingam-pro.web.app/?view=2d)

This site uses HTML, CSS, JavaScript and Three.js. There is no build step.

## Local preview

Open `src/index.html` in Chrome or serve the `src` directory with a local HTTP server. All scripts, images and fonts are bundled.

The homepage opens in **3D**. Choose **2D** beside the logo for the flat layout with a larger portrait and simple rings. Switching keeps the current section, theme and form entries. In 2D, the sound is off, the logo stays on RL. and the only moving element is a shimmer while images load. Choose **3D** to restore the interactive design. Sound stays off until you switch it on.

On a web server, adding `?view=2d` opens the static version directly and skips downloading the 3D scripts. Both views have small branded placeholders while images load. Reduced motion settings keep these placeholders still.

## Colour choices and local time

The portfolio starts in **Blue** every day. The top bar shows the visitor’s local weekday, date (dd/mm/yyyy) and time (hh:mm:ss am/pm). Use **Change colour** beside the clock on desktop or mobile to pick a colour or turn on **Daily rainbow**. Daily rainbow follows the local calendar, including when the page stays open overnight or returns from sleep.

| Sunday | Monday | Tuesday | Wednesday | Thursday | Friday | Saturday |
| --- | --- | --- | --- | --- | --- | --- |
| Red | Orange | Yellow | Green | Blue | Indigo | Violet |

Your choice applies in 2D, 3D, light and dark modes. The browser saves it in `rl-colour` when storage is available. Choose **Blue** to restore the default.

The selected colour appears on the portrait, decorative graphics, links, buttons and other accents. Light mode uses white pages with a soft wash behind the portrait. Each colour has its own dark backgrounds, matching text, service band and contact section. The three campaign photos retain their original colours on the cards, during loading and hover animations, and in the expanded views.

The email links, **Open email app** and **Copy draft** all add the local weekday, date, time and UTC offset when a visitor prepares a draft. For example, a visitor in India might see “Drafted on Monday, 21/12/2026 at 05:04:02 pm (UTC+05:30)”. The visitor can edit the draft before sending it. Copying only the email address still copies the plain address.

## 3D controls

- The header and footer show RL. for 2.5 seconds, flip for 625 milliseconds, then show ARV. for 2.5 seconds before turning back. The home link works on either face. Pause animations to keep RL. still.
- The active portrait appears as soon as it decodes. On slower connections, its small preview carries the same rotating mark. The campaign placeholders use ARV. Fast loads show a brief highlight. The headings, action buttons and ad copy stay visible.
- Drag horizontally across the portrait, tap it, or focus the spin control and press Enter or Space. Only the surrounding objects rotate.
- Hover over a service, contact or location icon to see it react. Use Tab to reach interactive controls. The service particles also react to the pointer and taps.
- Hover over an ad or focus its View concept button. Steam rises from the tumbler, the plant sways and the shoe springs into the air. Open any ad to see it moving alongside the campaign details. Touchscreens play the most visible card after scrolling settles.
- Use the speaker in the header, the sound switch by the campaigns or the speaker inside an open campaign or enquiry to turn on the instrumental background and click sounds. Adjust the volume beside “Behind the ad.” It starts at 30% once enabled. The page starts silent and mutes when the tab is hidden.
- Try the location pin, the video clapperboard, the search icon and the three campaign cards. Each plays a different short sound when selected. Hovering, scrolling and tabbing through the page remain quiet.
- Use the header’s pause button to stop motion and its play button to resume. The page respects the device’s reduced motion preference on load. The page behind an open campaign pauses while the selected artwork keeps moving. Rendering pauses when the tab is hidden.

## Edit

- src/index.html contains the introduction, campaign concepts, services, process and business contact details.
- src/style.css contains the layout, light and dark themes, and responsive rules.
- src/colours.css defines the palettes and top bar. src/colours.js controls the weekly cycle, picker, clock, favicon and illustration colours. src/site.js formats the clock and email timestamps.
- The logo, headlines, ad copy and italic accents use Newsreader. Navigation, body text, buttons and form controls use DM Sans. The original Google Fonts WOFF2 files and their SIL Open Font Licences are in src/assets. Keep the licences with the fonts.
- src/site.js handles navigation, theme choice, project enquiries and copying.
- src/orbit.js builds the 3D orbital band, tracks and floating objects. It uses a WebGL 2 renderer with a 2D canvas fallback.
- src/shimmer.css controls the coin turn, colours, embedded thumbnail previews and highlights. Each face holds for 40% of a 6.25 second turn. The lettering is in src/index.html. The spacing stays fixed across the flip.
- src/shimmer.js watches image decoding and theme changes. Its scroll events pause optional rendering while the visitor moves through the page. The site requests only the full portrait for the selected theme.
- src/motion.js controls drawing, input, step accents, service particles and contact waves. src/motion.css contains their layout and motion rules.
- src/studio.js and src/studio.css control the SVG reactions and ad playback. src/scenes.js contains the steam simulation, individual plant branches, shoe motion and shadows. They use the three subjects in the 1774 × 887 campaign strip. If you replace the artwork, adjust the object positions and masks to match.
- A Web Worker prepares each campaign on demand and draws with OffscreenCanvas. Browsers that lack those features or block Blob workers keep the still artwork and working campaign details.
- src/sound.js uses Web Audio to play a soft instrumental score with short sounds for each action. It synthesises the notes on the visitor’s device and uses no recordings or microphone input.
- src/assets/offline.css stores the campaign strip as an embedded WebP for local file previews. On the web, the site uses src/assets/campaigns.webp directly.
- src/vendor includes Three.js r169, bundled for use as a local browser script, and its MIT licence.
- src/assets contains the two portraits, campaign artwork, favicon and icon licence.

The “Let’s talk” form prepares an email to business.rajithlingam.va@gmail.com. It takes the address from the email copy button in src/index.html. Visitors choose Open email app, review the draft and press Send there. If their device has no default email app, they can use Copy draft and send it from webmail. The subject includes the selected service and “Marketing enquiry”. The site does not store messages or send them automatically. It stores the theme and motion preferences in the visitor’s browser when local storage is available.

The smiling portrait is for light mode. The straight-on portrait is for dark mode. The page uses the device preference first and remembers manual changes. The three AI-illustrated campaigns are creative concepts for prospective clients. They make no claims about past clients or results.

## Firebase Hosting

The Hosting configuration in `firebase.json` serves `src` and rewrites unmatched routes to the homepage. The existing Google verification page stays available. The ignore list excludes the previous portfolio’s PDFs, certificates, styles and scripts from Hosting.

To publish only the portfolio, run `firebase deploy --only hosting --project rajithlingam-pro` from `MyPortfolio_RL` after checking the changes.
