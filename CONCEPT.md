# Ghaam Technologies LLP — Website concept (v2)

**One-line idea:** a single glowing hub, *Ghaam*, with six tiles around it. Each tile is one thing the company does. Scroll, or click a tile, and it breaks away, grows, and explains itself. Click the G to see everything again.

Inspired by the hub on devnest.al. Like devnest, it is scroll-driven; Ghaam's version also lets you click any tile to jump to it, but the artwork, colours, content and code are Ghaam's own.

## 1. Positioning

| | |
|---|---|
| Who | Ghaam Technologies LLP |
| What | Education technology, software and AI products, and technology services |
| Promise | Tools designed around what a learner, team or organisation needs to get done |
| Tone | Calm, practical, plain-language. Confident without hype. |
| Audience | Schools and educators, learners, small and mid-sized organisations, teams with repetitive work |

## 2. Hero and the six tiles (hub content)

**Hero:** "Practical technology for learning and work." Study resources, apps and AI tools, shaped around what learners, educators and teams need to get done. Buttons: *Explore what we do* and *Start a project*.

| # | Icon | Group | Headline | Copy | What you get |
|---|---|---|---|---|---|
| 01 | Book | EdTech | Study resources that keep learners going. | Notes, practice sets and revision material, organised by topic and easy to use on any screen. | Topic-wise notes and revision guides · Practice questions with worked answers · Readable on phone, tablet and desktop |
| 02 | Clipboard-check | EdTech | Practice and assessment, made visible. | Quizzes and tests that give learners instant feedback, and give educators a clear view of progress. | Quizzes with explained answers · Progress views for educators · Reusable question banks |
| 03 | `</>` | Software & AI | Web apps built around your work. | From a first clickable prototype to software your team opens every day, shaped around how you already work. | Portals, dashboards and internal tools · Prototype first, then build in stages · Designed to be easy to learn |
| 04 | Phone | Software & AI | Mobile apps for everyday tasks. | Apps for Android and iPhone that put learning and routine work in people's pockets. | Android and iPhone · Simple, thumb-friendly design · Connected to your web tools |
| 05 | Nodes | Software & AI | Let recurring tasks run themselves. | We turn repeated steps into workflows that run on their own, with people stepping in only where judgement is needed. | Forms, approvals and reminders · Scheduled reports · Connections between the tools you already use |
| 06 | Sparkle | Software & AI | AI that finds, summarises and guides. | Search across your own documents, clear summaries and step-by-step guidance, with sources shown and a person always in charge. | Search across your documents · Summaries that show their sources · Guidance for learners and staff |

Each chapter's link opens the enquiry brief with the right topic pre-selected ("Discuss study resources", "Discuss a web app" and so on). The "what you get" points are hidden on phones and short screens to keep the story uncluttered.

## 3. Page structure

1. **Hero + hub (scroll story, also clickable)**: "Practical technology for learning and work." Hub on the right. Scrolling down, or clicking a tile, shrinks the hub to one side and flies that tile out beside its copy (hub side alternates per service). Each service has *All services* and previous / next buttons. Header links "Education" and "Software & AI" open the matching tile.
2. **Marquee strip**: saffron band repeating the offerings.
3. **Previews**: three small interactive sketches, clearly labelled as illustrations:
   - *Practice set*: a 3-question quiz with instant feedback and a score.
   - *Ask & summarise*: scripted "AI" steps, an answer and its sources. Labelled as a simulated demo.
   - *A task that runs itself*: a four-step workflow lighting up in sequence.
4. **Who we work with** (new): Schools, coaching centres and educators · Learners and training teams · Growing organisations.
5. **How we work**: "How a project runs with us." Listen → Shape → Build → Support.
6. **About**: "Technology starts with a practical problem." Three principles: Practical first, Plain language, People in charge.
7. **Contact**: "Tell us what you're working on." Opens the existing enquiry-brief dialog (copy or download; nothing is sent anywhere).
8. **Footer**: legal name with "(Limited Liability Partnership)".

## 4. Visual direction

- **Palette**: restrained. Near-black navy `#060914` to `#141c30` for the stage, graphite glass `#232c42` to `#0e1320` for tiles, soft white `#d9deea` for icons, hairline white borders at 10 to 20% opacity. Saffron `#ff9f00` (the logo's orange) is the only accent: buttons, the selected tile and the logo's sun. Light lavender `#edf1f8` for the About section.
- **The hub**: the Ghaam logo mark (the G and sun) at the centre, extruded in 3D in a "graphite" finish (dark-glass G matching the tiles, with a thin light edge, and a brand-orange sun; no glow), turning gently. The header logo keeps the exact brand colours. Six slim hairline connectors radiate from it. Six dark-glass tiles with thin line icons; hovering lifts a tile and shows its name, and the selected tile gets a saffron edge and icon.
- **Type**: system sans (SF / Helvetica Neue), heavy weight, tight tracking for headlines. Small uppercase saffron eyebrows.
- **Motion**: scroll-linked and eased. Clicking a tile, the G, the back / next buttons or pressing ← / → smoothly scrolls to that service. The hub idles with a gentle float and responds to the pointer. Sections fade up as they enter. Marquee and orbit loop slowly.
- **Accessibility**: respects *reduce motion* (shows a static layout with all six sections stacked), every tile and the logo are real buttons (Tab, Enter), ← / → step through services, Esc returns to the overview, visible focus rings, hidden service text is removed from tab order.

## 5. How the hub is built

Pure CSS 3D transforms driven by one `requestAnimationFrame` loop in `site.js`. No libraries, no build step, same as the existing site.

- Scroll position gives a number from 0 (overview) to 6. Clicks and keys scroll to the matching position. The hub is drawn 1.5x larger wherever the screen has room.
- Each view has a weight that is 1 on its plateau and fades to 0 either side. Weights always add up to 1, so the hub pose and the text cross-fade smoothly.
- Each tile blends between its *ring slot* (around the hub) and its *featured pose* (large, centre), with an arc, spin and depth lift on the way.
- The loop pauses when the hub is off screen, and with *reduce motion* on, views switch instantly.

## 6. Things to decide / provide

- **Real content**: product names, screenshots, any customers or results. I did not invent any numbers, clients or testimonials.
- **Contact method**: the dialog currently copies or downloads a brief. A real contact form needs a service to receive it, or a mailto / WhatsApp link.
- **Optional next steps**: a dedicated Education page, a case-study template, a blog or resources area, Hindi / regional-language toggle, analytics.
- **Hosting**: the site files sit at the repository root. The page itself is static; the enquiry form needs PHP (see CONTACT-FORM.md).

## 7. Files

```
Ghaam-Website-v2/
  Open Website.command   double-click to preview at http://127.0.0.1:8766/
  index.html  styles.css  site.js  contact.php
  phpmailer/  assets/  (logo, light logo, favicons)
```

The original site in `Ghaam-Website/` is untouched.
