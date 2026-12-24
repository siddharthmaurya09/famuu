# Winter Wonderland Birthday ✦

A long-form, winter-night birthday experience built with plain HTML, CSS and JavaScript. No build step, paid service, framework, or backend required.

## Features
- Gift-opening hero with winter illustration, animated snowfall and confetti
- Personalizable birthday name and letter
- Countdown date picker
- Multi-photo upload, captions, reorder controls, delete and lightbox
- Photos and guestbook wishes saved in browser IndexedDB
- Flip-to-reveal birthday wish cards
- Local audio file picker with native player (no autoplay)
- Final surprise reveal and confetti celebration
- Export memories and wishes as a JSON backup
- Responsive layout, keyboard-accessible controls and reduced-motion support

## Run locally
1. Download or clone this repository.
2. Open `index.html` in a modern browser. For best results, run a local server:
   - VS Code: install Live Server, right-click `index.html`, choose **Open with Live Server**.
   - Or run `python -m http.server 8000` from this folder and visit `http://localhost:8000`.

## Publish with GitHub Pages
1. Create a new GitHub repository and upload the contents of this folder (make sure `index.html` is at the repository root).
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select `main` and `/(root)`, then Save.
5. Wait for the deployment and open the URL shown in the Pages section.

GitHub Pages serves static files. It does not provide a server/database endpoint for visitor uploads.

## Important photo storage note
The photo picker saves selected photos in **IndexedDB in the current browser on the current device**. This is useful for building and previewing your keepsake, but it does not upload photos to GitHub or make them visible to other visitors. Browser data can be cleared, and it will not automatically follow the page to another device.

To make photographs permanently visible to everyone:
1. Put optimized image files in a repository folder such as `assets/gallery/`.
2. Add image references to `index.html` or extend the gallery's starter data in `js/app.js`.
3. Commit and push the changes to GitHub.

The **Export my memories & wishes** button downloads a local JSON backup. Keep it somewhere safe. The chosen audio file is a local preview and is not uploaded or shared either; add a properly licensed audio file to the repository if you want all visitors to hear it.

## Personalize
- Click **Personalize** at the bottom-right.
- Change the birthday person's name and message, then save.
- Upload photos and add captions in the gallery.
- Choose a birthday date for the countdown.
- Choose a local audio file if you want a soundtrack.
- Add guestbook wishes.

Edits and uploaded content are local to your browser. To make the name and letter the same for everyone, edit the default values in `index.html` and push the updated files.

## Before sharing
- Replace the title/description and social preview metadata in `index.html`.
- Add the birthday person's real photos to the repository if they should be visible to all visitors.
- Use only music and images you have permission to publish.
- Test the published GitHub Pages URL on a phone and desktop.

## Repository layout
```text
winter-wonderland-birthday/
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── app.js
├── assets/
└── README.md
```
