# Berk Yilmaz

A responsive personal portfolio with selected projects, research, and a short bio. Open [index.html](index.html) in a browser. The site runs from disk or any static web host, including a subdirectory. It has no build step or external runtime dependencies.

## Making changes

- Edit the copy, project links, and papers in `index.html`. Each project has an anchor for the card and a neighboring `template` for its detail view.
- `tools/paint.js` contains the original artwork. To update it, edit the source, open [the export page](tools/artwork.html) in a browser and save the changed WebP files in `assets/`. The site uses those files directly.
- `mural.js` calculates the satellite flight path and handles pointer tilt. CSS animates the drift and radio waves. Motion stops when the tab is hidden or the artwork is offscreen.
- `sculptures.js` prepares a transparent canvas when a card approaches the viewport. Its shapes respond to pointer movement and keyboard focus. The painted background stays in a separate image.
- `script.js` handles navigation, gallery controls, project dialogs, and local time in San Francisco.
- `style.css` defines layout, colors and typography. The font stack uses the native Apple system font on Apple devices and a locally hosted copy of [Inter](assets/inter-LICENSE.txt) elsewhere.

## Satellite animation

Move the pointer across the opening section to tilt the satellite. Click or tap the satellite to send it on a short flight beneath the links. Keyboard users can focus the satellite and press Enter or Space.

The lower right button pauses and resumes the scene, including a flight in progress. With reduced motion enabled, the scene starts paused. Select Play to enable the satellite.

## Content

Profile details come from [GitHub](https://github.com/berkyilmaz01). Background material includes [Coruzant’s profile](https://coruzant.com/profiles/berk-yilmaz/), [Berk’s interview](https://authoritymag.co/articles/berk-yilmaz-of-noah-labs-inside-the-push-to-secure-autonomous-ai-agents-and-mission-critical-sof), and [Noah Labs](https://www.noahlabs.ai/). The project cards and research summaries link to their sources.

## Checking the site

Open the page on desktop and at a narrow phone width. Check each section link, swipe the project gallery or use its arrows, and open each project's detail view. With keyboard focus on a project, use the arrow keys to move between cards, Enter to open, and Escape to close.

Test the satellite flight, pause and resume on desktop and touch. Check that scrolling works across the artwork. With reduced motion enabled in system preferences, the background starts paused and the project drawings stay still.
