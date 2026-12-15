# Rajithlingam Anbumani | Digital Marketing

The digital marketing portfolio at [rajithlingam-pro.web.app](https://rajithlingam-pro.web.app/) uses static HTML, CSS and JavaScript. It requires no build tools.

## Review

Open src/index.html in Chrome. The two portraits, campaign concepts, icons, styles and interactions are included. Newsreader and DM Sans load from Google Fonts when online. System fonts take over offline.

## Edit

- src/index.html contains the introduction, campaign concepts, services, process and business contact details.
- src/style.css contains the layout, colours, light and dark themes, and responsive rules.
- src/site.js handles navigation, theme choice, project enquiries and copying.
- src/assets contains the two portraits, campaign artwork, favicon and icon licence.

The “Let’s talk” form prepares an email to business.rajithlingam.va@gmail.com. It takes the address from the email copy button in src/index.html. Visitors choose Open email app, review the draft and press Send there. If their device has no default email app, they can use Copy draft and send it from webmail. The subject includes the selected service and “Marketing enquiry”. The site does not store messages or send them automatically. It stores the theme preference in the visitor’s browser.

The smiling portrait is for light mode. The straight-on portrait is for dark mode. The page uses the device preference first and remembers manual changes. The three AI-illustrated campaigns are creative concepts for prospective clients. They make no claims about past clients or results.

## Firebase Hosting

The Hosting configuration in `firebase.json` serves `src` and rewrites unmatched routes to the homepage. The existing Google verification page stays available. The ignore list excludes the previous portfolio’s PDFs, certificates, styles and scripts from Hosting.

To release only this site, run `firebase deploy --only hosting --project rajithlingam-pro` from `MyPortfolio_RL` after checking the changes.
