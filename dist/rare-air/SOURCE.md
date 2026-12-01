# Rare Air scoring and display

## Rarity source

Scores use **wordfreq 3.1.1**, by Robyn Speer: https://github.com/rspeer/wordfreq.
The English language snapshot combines multiple text domains through approximately 2021.
This is measured general English usage, **not** a measured probability that a second grader
will give a particular response to a Rare Air prompt. Multiword frequency is estimated from
component words with wordfreq's method; it is not a directly measured phrase count.
No student names, responses, browsing data or identifiers are in the public frequency subset.

`frequency.js` is a compact attributed English-only subset derived by
`scripts/build-rare-air-frequency.py` using wordfreq==3.1.1. Its data license is CC BY-SA 4.0.
The source credits and modifications are embedded in that file; retained upstream credits
are in `frequency-NOTICE.md` and `wordfreq-LICENSE.txt`. SUBTLEX is freely available data.

An answer is first checked against its question's accepted list. Rarity never validates
an otherwise invalid answer. Equivalent spelling, alias and inflection groups share their
highest available frequency, so a less usual spelling does not buy more fuel.
For a known Zipf frequency z: `fuel = clamp(round(7.5 - z), 1, 5)`.
Every one-unit decrease in Zipf corresponds to approximately ten times lower language usage.
An accepted answer with missing frequency data gets 1 practice fuel, not a rarity jackpot.
The original authored 2/4 categories have been removed from the question data.

These are estimates with corpus, language, meaning and phrase limitations. The game does not
measure ability, vocabulary age, prompt-specific response rarity, or player percentiles.

## Challenge and map

Seven questions; maximum 35 fuel. Pluto requires 27. Reach Pluto by the end of question
six, then earn 5 fuel on question seven to become champion and fly beyond the solar system.
A final answer can still help a flight reach Pluto, but cannot retroactively qualify it for
the champion win. A high total alone does not award champion. Every question has at least
one accepted 5-fuel answer. Earth 0; Mars 6; Jupiter 10; Saturn 14; Uranus 18; Neptune 22;
Pluto 27. Mercury and Venus appear behind Earth. The illustrated map is not to scale.

Daily game #1 is December 1, 2026. The game number advances every calendar day at midnight
America/Los_Angeles time. A date-derived seed gives all players the same seven questions
in the same order for that game. Replaying the day repeats the same questions. The class
code identifies a class and never rotates automatically; the private student link remains
stable. The teacher board shows the current day; past flight records remain intact.

## Results and classroom continuity

The flight report uses the existing pixel astronauts, a bright fuel total, achieved marker,
a seven-answer fuel chart, and an accessible text log. It has no simulated player distribution,
made-up percentile, flashing effects, timer pressure or student records in public assets.

The client and Apps Script backend load the same frequency data and rules. Flight tickets
include the scoring version; the server recomputes all fuel and Pluto eligibility.
New saved rows use F for scoring version, G for champion, H for game day, and I for game number. Earlier rows
stay in place. The daily board filters by game day; the top-three board uses only the
current scoring version, champions first, so old 2/4 scores are not ranked against the new scores.

The real class roster, existing class link, teacher PIN, Sheet ID and restricted Sheet stay
in the existing deployment/Sheet and are not included here. No additional Google scopes needed.

Verification: `node --test tests/*.test.cjs`; `node classroom/rare-air/pack.cjs <new-external-folder>`.

## Interface typography and assets

Rare Air uses locally hosted Fredoka for display text and pilot names, and Nunito Sans for
reading and controls. Fredoka is sourced from google/fonts/ofl/fredoka; both font licenses
are retained in dist/fonts. Apps Script packaging embeds these same fonts in the existing
single-file deployment so the classroom view has no external font dependency. Pixel pilot
artwork remains code-drawn; native button semantics, full pilot names for assistive
technology, focus indicators, touch targets, and reduced-motion behavior are preserved.
