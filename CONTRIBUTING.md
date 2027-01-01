# Contributing

Start with one visitor task, the smallest reproducible prompt and a specific failure. Use fictional data and cleared assets. Remove private client details, enquiry records, credentials and identifiable screenshots from reports.

## Improve an industry pattern

Edit the business table in [industries.md](skills/website-design-studio/references/industries.md). Keep six fields per entry. Include a research question, a journey, a visual idea, a mobile adaptation and a failure worth testing. Keep the table free of literal vertical bars in cells. Update expectations and the cover count when adding a new category.

## Check a change

Run `npm ci`, `npm run build` and `npm test`. For layout or interaction changes run the browser checks described in the [README](README.md). For model changes test the camera path and regenerate the stills. For a server change test the duplicate submission case. State which checks passed and which were unavailable.

## Report a problem

Include the route or prompt, browser, viewport, input type, steps, actual result, expected result and a retest. Keep sensitive business information out of public discussions.
