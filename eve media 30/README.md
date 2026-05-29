# Eve Media — Website (v14)

A custom-coded multi-page site for Eve Media. Work-page popups + mobile polish.

## What's new in v14

**Work page now has popups, exactly like the homepage service boxes.** All eight case study cards on the work page got the same treatment:
- Tap anywhere on a card (or the new "Learn more →" button) and a popup slides up
- Each case study has a rich popup with hero image, eyebrow tag, headline, full story (3 paragraphs of narrative — the campaign, the work, the result), a four-step process strip, and a gold pull-quote highlight at the bottom
- Closes via × button, tapping the dark backdrop, or pressing Escape

The eight stories: 42M views in 90 days, 8K-to-240K followers, 200-seat venue every weekend, $2.3M in bookings, first million followers, day-one launch with 18K signups, custom booking app in 12 weeks, $12M in vehicle sales.

The popup engine is the same isolated bulletproof module — works on both homepage AND work page automatically because it uses generic event delegation (matches any `[data-modal]` element). You'll see the `[Modal] initialized. Bound feature cards: 15` message in the console on work.html (7 service features + 8 work cards = 15).

**About hero — two lines no longer cramped (mobile only).** Line-height on the hero title was `0.94` globally, which works fine on desktop where the giant typography has room to breathe. On phones the same setting made "The story" and "behind EVE." nearly touch each other. Now `1.08` on mobile only, plus visible margin between the two `<span data-rise>` lines. Reads as two clean separate phrases.

**About hero — less brown (mobile only).** The dark hero section was eating most of the screen on phone. Shortened the section padding on mobile (`clamp(2.5rem, 7vh, 4.5rem)` top instead of the larger global value), and reduced the spotlight glow opacity to 0.55. The dark area is more contained now — feels like a header, not the whole screen.

**Bento "Cultural brand build" tile filled out (mobile only).** Was a single-column tile sitting next to an empty space in the right column. Now it spans both columns on phones — same shape and prominence as the top "Multi-platform retainer" tile. No more visual hole.

**Bigger nav logo on phone.** Bumped from `scale(1.35)` to `scale(1.5)` — about 11% bigger than v12's mobile size. Header pad nudged up to `0.65rem` to give the bigger logo a bit of breathing room. Desktop nav is untouched.

**Bento overlay glassier on phone.** The text overlay gradient over each bento image is now smoother — four-stop gradient that fades from `rgba(0,0,0,0.82)` at the bottom up through three intermediate stops to fully transparent at the top. No more hard cutoff between the dark text area and the image above it; feels more like glass laid over a photo.

**Subtle nav gold tint.** Added a faint gold-to-transparent overlay on the top edge of the nav bar across all screens. Adds depth, makes the header feel more layered.

## File map

```
evemedia/
├── index.html       ← 7 service popups (data-modal on each feature)
├── about.html       ← Mobile line spacing + logo positioning fixed
├── services.html
├── work.html        ← 8 case-study popups (data-modal on each card) + modal container
├── team.html        ← 4 cards
├── contact.html
├── styles.css       ← v14 mobile polish + card__learn button
└── main.js          ← Modal data for 7 services + 8 work cards in one combined object
```

## Deploying

Drag the `evemedia` folder onto [netlify.com/drop](https://app.netlify.com/drop). Note the new URL each time.

## Verifying the work popups work

After deploying, open the work page on your phone (or desktop with DevTools open):
- **Console message:** should see `[Modal] initialized. Bound feature cards: 8` (or 15 on the homepage since that page has both features and… well, only feature cards on homepage but 8 work cards on the work page)
- **Tap any work card:** popup slides up with the case study detail
- **Close it** with ×, backdrop, or Escape
