# Berk Yilmaz

A responsive personal portfolio with selected projects, research, and a short bio. Open [index.html](index.html) in a browser. The site runs from disk or any static web host, including a subdirectory. It has no build step or external runtime dependencies.

## Making changes

- Edit the copy, project links, and papers in `index.html`. Each project has an anchor for the card and a neighboring `template` for its detail view.
- `tools/paint.js` contains the original artwork. To update it, edit the source, open [the export page](tools/artwork.html) in a browser and save the changed WebP files in `assets/`. The site uses those files directly.
- `mural.js` positions the satellite over its background and handles pointer tilt. CSS animates the drift and radio waves. Motion stops when the tab is hidden or the artwork is offscreen.
- `sculptures.js` prepares a transparent canvas when a card approaches the viewport or appears in a career highlight. Its shapes respond to pointer movement and keyboard focus. The painted background stays in a separate image.
- `script.js` handles navigation, career highlights, gallery controls, project dialogs, and local time in San Francisco.
- `style.css` defines layout, colors and typography. The font stack uses the native Apple system font on Apple devices and a locally hosted copy of [Inter](assets/inter-LICENSE.txt) elsewhere.

## Career highlights and motion

Select a topic, use the arrow keys, or swipe across the story. Home and End jump to the first and last tabs. The Sentinel and SNN-Space links open the same details as their project cards.

The satellite drifts in place independently of the highlights. The lower right button pauses and resumes the artwork. With reduced motion enabled, the scene starts paused and the highlight text changes instantly.

## Content

Profile details come from [GitHub](https://github.com/berkyilmaz01). Background material includes [Coruzant’s profile](https://coruzant.com/profiles/berk-yilmaz/), [Berk’s interview](https://authoritymag.co/articles/berk-yilmaz-of-noah-labs-inside-the-push-to-secure-autonomous-ai-agents-and-mission-critical-sof), and [Noah Labs](https://www.noahlabs.ai/). The project cards and research summaries link to their sources.

## Checking the site

Open the page on desktop and at a narrow phone width. Check each section link, swipe the project gallery or use its arrows, and open each project's detail view. With keyboard focus on a project, use the arrow keys to move between cards, Enter to open, and Escape to close.

Switch highlights on desktop and touch, check that the satellite stays anchored, then test pause and resume. Check that scrolling works across the artwork. With reduced motion enabled in system preferences, the background starts paused and the project drawings stay still.
