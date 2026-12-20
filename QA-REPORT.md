# Ghaam website v2: test report

**Date:** 18 December 2026
**Build tested:** the site files, then in `dist/` (Graphite hub finish); they now sit at the project root
**How it was tested:** automated runs in headless Google Chrome 159, driven over the DevTools protocol. Screens tested were 1280×800 desktop, 375×812 mobile (touch, 4× CPU slowdown), reduced motion, and JavaScript switched off. The code was also reviewed by hand.

**Result:** 58 of 58 checks pass after the fixes listed below. The browser console showed no errors, no network failures and no content security policy violations.

## 1. Functionality

| Area | Checks | Result |
|---|---|---|
| Hub tiles | Each of the 6 tiles opens its service. Clicking the selected tile returns to the overview. | Pass |
| Ghaam centre | Returns to the overview from any service | Pass |
| Scroll | Scrolling selects the matching service (views 2, 5 and back to 0) | Pass |
| Service controls | Next, Previous (wraps 1 → 6), All services. Focus moves to the service heading. | Pass |
| Keyboard | ← → step through services; Esc goes to the overview. These keys are ignored when the hub is off screen. | Pass |
| Header links | Education → Study resources; Software & AI → Web apps | Pass |
| Logo / Back to top | Jumps to the top and resets the hub, the quiz and the Ask demo | Pass |
| Practice quiz | Marks answers, explains each one, scores 2 of 3, Try again restarts | Pass |
| Ask & summarise | Shows the answer with sources; rapid clicking still gives one answer | Pass |
| Enquiry dialog | Opens as a modal with the topic pre-filled from the service. An empty goal is blocked with a clear message. Download gives a plain-text brief. Copy shows a status. Close and Esc both work. | Pass |
| Mobile | Menu opens and closes, tiles respond to taps, the selected tile clears the heading, and the page never scrolls sideways | Pass |
| Reduced motion | Tiles still work, the hub holds still and no animations loop | Pass |
| No JavaScript | The headline, copy and calls to action stay readable; the hub is simply absent | Pass |

## 2. Performance

| Measure | Result |
|---|---|
| Page weight | 97 KB in 5 requests: HTML 21, CSS 36, JS 24, logo 11, favicons. No images, fonts or third-party files. |
| Load (local) | DOM ready 47 ms, load 58 ms, largest paint 100 ms |
| Layout shift (CLS) | 0 |
| Long tasks | None (an earlier run showed one 78 ms task at start-up) |
| Hub animation, desktop | 60 fps idle and while scrolling the story; 0 dropped frames |
| Hub animation, mobile with 4× slower CPU | 60 fps; 0 dropped frames |
| Off-screen behaviour | The hub animation loop stops when the hub leaves the screen |
| Memory | About 1 MB of JavaScript heap; 614 page elements |

These frame rates come from headless Chrome, so treat them as indicative. A real low-end phone is the final test.

## 3. Security

- **No data leaves the page.** The enquiry is copied or downloaded on the visitor's device, and nothing is sent to a server.
- **No third-party code.** There are no scripts, fonts, trackers or embeds from other sites.
- **Typed text is never rendered as HTML.** I tested this with `<img src=x onerror=…>` in the form. The only `innerHTML` uses are fixed text written into the code.
- **Local preview server.** It listens on 127.0.0.1 only and served the site folder (then `dist`).
- **Added in this round:** a content security policy that allows only the site's own files, with no plugins and no outside form targets. Also a referrer policy, so other sites see only the domain, not the full page address.
- **For the live host (to set as response headers):**

  ```
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  Content-Security-Policy: frame-ancestors 'none'
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  ```

  `frame-ancestors` stops other sites from framing the page (clickjacking). It only works as a header, not in the page.

## 4. Usability and accessibility

| Check | Result |
|---|---|
| Language, title, description | Set |
| Headings | One h1; no skipped levels |
| Images | All have alt text |
| Buttons and links | All have accessible names; every tile and the logo centre is a real button |
| Form fields | All labelled |
| Colour contrast | Every text element meets WCAG AA (solid backgrounds checked) |
| Keyboard | The skip link shows on focus. Tab order runs: menu → logo centre → 6 tiles → calls to action. Every focused item shows a ring; the tiles get a saffron outline plus their label. |
| Hidden views | Services not on screen are inert, so the Tab key never lands on invisible content |
| Mobile tap targets | All at least 24×24 px |
| Duplicate IDs, broken in-page links | None |

## 5. Fixed in this round

1. **Small text on mobile:** tile labels were 10.7 px and topic tags 11.5 px. Both are now at least 12 px.
2. **Decorative arrow icons:** 26 icons inside links and buttons were still reachable by screen readers. They are now hidden from them.
3. **Empty enquiry:** "Copy brief" showed the browser's generic message, while "Download brief" showed a friendly one. Both now say "Please enter your goal or requirement."
4. **Content security policy and referrer policy:** added.
5. **Link previews:** added Open Graph and Twitter tags (title, description, site name), so shared links show a proper card.

## 6. Open items

1. **No way to send an enquiry (most important).** Visitors can copy or download a brief, but the site gives no email address, phone number or form destination to send it to. Add a contact address, or connect the form to a form service before launch.
2. **Needs the final domain:** a share image (`og:image`) and a canonical link both need absolute addresses.
3. **Cosmetic, mobile only:** in a service view, the selected tile partly overlaps one of the small ring tiles beside it.
4. **Not covered by these tests:**
   - Safari and Firefox
   - real phones
   - a screen-reader walkthrough (VoiceOver)

## Reproducing the tests

The tests were automated scripts run in headless Google Chrome over the DevTools protocol, with no other dependencies. Those scripts were temporary and were not kept, so re-running these checks means writing them again.
