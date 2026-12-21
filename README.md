# Berk Yilmaz

A responsive personal portfolio with selected projects, research, media appearances, and a short bio. Open [index.html](index.html) in a browser. The site runs from disk or any static web host, including a subdirectory. It has no build step or external runtime dependencies.

## Making changes

- Edit the copy, project links, and papers in `index.html`. Each project has an anchor for the card and a neighboring `template` for its detail view.
- `tools/paint.js` contains the original artwork. To update it, edit the source, open [the export page](tools/artwork.html) in a browser and save the changed WebP files in `assets/`. The site uses those files directly.
- `mural.js` positions the satellite over its background and handles pointer tilt. CSS animates the drift and radio waves. Motion stops when the tab is hidden or the artwork is offscreen.
- `sculptures.js` prepares a transparent canvas when a card approaches the viewport or appears in a career highlight. Its shapes respond to pointer movement and keyboard focus. The painted background stays in a separate image.
- `script.js` handles navigation, career highlights, gallery controls, project dialogs, and local time in San Francisco.
- `style.css` defines layout, colors and typography. The font stack uses the native Apple system font on Apple devices and a locally hosted copy of [Inter](assets/inter-LICENSE.txt) elsewhere.

## Career highlights and motion

Drag the top note sideways or use the arrows to move through the stack. With keyboard focus on the stack, use Left and Right to turn the notes or Home and End to jump to the first and last ones. Open a note to read the Sentinel or SNN-Space project details or to visit the biography. The ink illustrations live in `assets/terminal.svg`, `assets/lens.svg` and `assets/orbit.svg`.

The satellite drifts in place independently of the highlights. The lower right button pauses and resumes the artwork. With reduced motion enabled, the scene starts paused and the highlight text changes instantly.

## Media

The [Media section](index.html#media) highlights the CNBC-e clip and The Digital Executive interview. Each illustration opens the first recording link. The other links open alternate formats of the same interview. The artwork lives in `assets/television.svg` and `assets/microphone.svg`. Playback stays on the publisher’s site so browsing the portfolio never loads third-party players.

Add coverage in the `.press` list in `index.html`. Each entry links to the original source and summarizes its topic in Berk’s voice. The undated Google Cloud case study leads the list, followed by dated coverage in reverse chronological order. Use the publication month for dates and keep multiple formats of one appearance together.

## Content

Profile details come from [GitHub](https://github.com/berkyilmaz01). Background material includes [Coruzant’s profile](https://coruzant.com/profiles/berk-yilmaz/), [Berk’s interview](https://authoritymag.co/articles/berk-yilmaz-of-noah-labs-inside-the-push-to-secure-autonomous-ai-agents-and-mission-critical-sof), and [Noah Labs](https://www.noahlabs.ai/). The project cards and research summaries link to their sources.

## Checking the site

Open the page on desktop and at a narrow phone width. Check each section link, swipe the project gallery or use its arrows, and open each project's detail view. With keyboard focus on a project, use the arrow keys to move between cards, Enter to open, and Escape to close.

Turn the notes with a mouse, touch and a keyboard. Check that the satellite stays anchored, then test pause and resume. Check that scrolling works across the artwork. With reduced motion enabled in system preferences, the background starts paused and the project drawings stay still.
