# Berk Yilmaz

A responsive personal portfolio with selected projects, research, and a short bio. Open [index.html](index.html) in a browser. The site runs from disk or any static web host, including a subdirectory. It has no build step or external runtime dependencies.

## Making changes

- Edit the copy, project links, and papers in `index.html`. Each project has an anchor for the card and a neighboring `template` for its detail view.
- `paint.js` contains the original brush drawings, the name lettering, and the monochrome ink palette. Each panel is drawn on an offscreen canvas with repeatable brush marks.
- `mural.js` animates the satellite, radio waves and stars. It suspends the animation when the page is hidden or the hero is offscreen.
- `sculptures.js` draws the rotating and shifting project graphics over their painted backgrounds. They respond to pointer movement and keyboard focus.
- `script.js` handles navigation, gallery controls, project dialogs, and local time in San Francisco.
- `style.css` defines layout, colors and typography. The font stack uses the native Apple system font on Apple devices and a locally hosted copy of [Inter](assets/inter-LICENSE.txt) elsewhere.

## Satellite animation

Move the pointer across the opening section to tilt the satellite and shift the stars. Click or tap the satellite to send it on a short flight beneath the links. Keyboard users can focus the satellite and press Enter or Space.

The round button pauses and resumes the scene, including a flight in progress. With reduced motion enabled, the scene starts paused. Select Play to enable the satellite.

## Content

Profile details come from [GitHub](https://github.com/berkyilmaz01). Background material includes [Coruzant’s profile](https://coruzant.com/profiles/berk-yilmaz/), [Berk’s interview](https://authoritymag.co/articles/berk-yilmaz-of-noah-labs-inside-the-push-to-secure-autonomous-ai-agents-and-mission-critical-sof), and [Noah Labs](https://www.noahlabs.ai/). The project cards and research summaries link to their sources.

## Checking the site

Open the page on desktop and at a narrow phone width. Check each section link, swipe the project gallery or use its arrows, and open each project's detail view. With keyboard focus on a project, use the arrow keys to move between cards, Enter to open, and Escape to close.

Test the satellite flight, pause and resume on desktop and touch. Check that scrolling works across the artwork. With reduced motion enabled in system preferences, the background starts paused and the project drawings stay still.
