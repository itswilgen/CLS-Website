# Phone test (Phase 4 batch D)

The real-phone check before launch. It runs on your Wi-Fi only; nothing goes online.

## 1. Start the preview (on the Mac)
- Claude starts it with the `cls-preview-lan` entry, or in a terminal, from the CLS-Website folder:
  `npm run build && PREVIEW_LAN=1 npm run preview -- --host`
- If macOS asks "Allow incoming connections" for node, click Allow (only while testing).
- The Mac's Wi-Fi address can change. Check it with `ipconfig getifaddr en0` (it was `10.0.5.71` on 2026-12-09).
- `PREVIEW_LAN=1` sends the same security headers as the live site, minus the two that need https.

## 2. Speed test (Android, Chrome) — goal: lowest second 45 fps or more
1. The phone and the Mac must be on the same Wi-Fi. Turn off battery saver: it can slow the screen down.
2. Open `http://10.0.5.71:5191/?fps` in Chrome. A small box shows `now · avg · low · seconds`.
3. Wait for the sound check to finish, then tap **Reset** right before you start scrolling. Time with the screen locked or another app open is not counted (fixed 2026-12-09, after the first run showed "low 0").
4. Scroll slowly from the top to the bottom of the page (about 1 minute). Stop in the light show and the gallery for a few seconds.
5. Take a screenshot of the box at the bottom. **low** is the slowest second; it should be 45 or more.
6. Write down where it felt choppy, if anywhere (for example "the blue wash in the light show").

## 3. What to check on the phone
- [ ] The 3D stage in the hero shows, and the "Pause show" button stops it
- [ ] The light show washes fill the screen and change colour as you scroll
- [ ] The gallery swipes sideways with a finger; the page itself never scrolls sideways
- [ ] The menu (top right) opens, closes, and each link jumps to its section
- [ ] The booking form: the keyboard does not cover the field you type in; the date picker opens; an empty send shows the messages under the fields
- [ ] Contact buttons open Messenger, the phone dialer, SMS and email (open them, but don't send anything)
- [ ] The text is easy to read outdoors at normal brightness
- [ ] Turn the phone sideways (landscape): nothing overlaps
- [ ] Android Settings → Accessibility → **Remove animations** on: reload; the page should be still (no flicker, no moving glow), with all text visible. Turn it back off after.

## 4. iPhone (Safari), if you can borrow one
Same steps 2 and 3. Turn off Low Power Mode first: it limits the screen to 30 fps.

## 5. Send back to Claude
Phone model, Chrome version (Settings → About Chrome), the screenshot of the speed box, and anything that looked wrong or felt slow (with the section name).
