# Berk Yilmaz

A responsive personal portfolio with selected projects, research, and a short bio. Open [index.html](index.html) in a browser. The site runs from disk or any static web host, including a subdirectory. It has no build step or external runtime dependencies.

## Making changes

- Edit the copy, project links, and papers in `index.html`. Each project has an anchor for the card and a neighboring `template` for its detail view.
- Adjust the palette, spacing, and layout in `style.css`. The font stack uses the native Apple system font on Apple devices and a locally hosted copy of [Inter](assets/inter-LICENSE.txt) elsewhere.
- `silk.js` renders the interactive background in WebGL with a simpler gradient fallback. Move the pointer or drag horizontally to bend the colors. Click or tap for a ripple. Pick a palette at the bottom of the hero or use the pause control to freeze the scene.
- `sculptures.js` draws the project graphics on canvas. They respond to pointer movement and keyboard focus.
- `script.js` handles navigation, gallery controls, project dialogs, and local time in San Francisco.

## Colors

These values come from [Apple’s homepage stylesheet](https://www.apple.com/v/homepage/a/styles/main.built.css).

| Role | Color |
| --- | --- |
| Primary text | `#1D1D1F` |
| Secondary text | `#6E6E73` |
| Light background and dark-theme text | `#F5F5F7` |
| Button fill and focus ring | `#0071E3` |
| Button hover and active | `#0076DF` and `#006EDB` |
| Links on light and dark surfaces | `#0066CC` and `#2997FF` |
| White and black backgrounds | `#FFFFFF` and `#000000` |

## Content

Profile details come from [GitHub](https://github.com/berkyilmaz01). Background material includes [Coruzant’s profile](https://coruzant.com/profiles/berk-yilmaz/), [Berk’s interview](https://authoritymag.co/articles/berk-yilmaz-of-noah-labs-inside-the-push-to-secure-autonomous-ai-agents-and-mission-critical-sof), and [Noah Labs](https://www.noahlabs.ai/). The project cards and research summaries link to their sources.

## Checking the site

Open the page on desktop and at a narrow phone width. Check each section link, swipe the project gallery or use its arrows, and open each project's detail view. With keyboard focus on a project, use the arrow keys to move between cards, Enter to open, and Escape to close.

Verify that all four palettes work while the animation is paused. With reduced motion enabled in system preferences, the background starts paused and the project drawings stay still.
