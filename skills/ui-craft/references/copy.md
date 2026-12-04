> Adapted from taste-skill (Leonxlnx/taste-skill, MIT, commit f6b7657). Modified for ui-craft.

# Copy

Say what it is and what it does, in words a stranger understands in five seconds. Every sentence is one you would say out loud to a customer. No metaphors, poetry, invented terms or ad wording (the one brand line of rule 3 aside). A site you study is a description only: learn how it is written (plain, category first), never its words.

The rules in `base-rules.md` § 2 (HON) and § 11 (CPY) bind every line here. Where this layer and those rules differ, the base rules win.

## The copy layer

Load this file for any page build (Marketing) and for any UI copy (App). Load the others when the work calls for them:

| File | Load when | Holds |
|---|---|---|
| `copy/voice.md` | before the first sentence of a Marketing page | the fact sheet, the voice card, the page's shape from the reader's questions, the device budget, the checks |
| `copy/registers.md` | while writing the voice card | twelve voices to choose from and which suit which trade |
| `copy/moves.md` | before drafting a whole page | the move for each part: hero forms, headings, story, features, proof, prices, buttons, microcopy, footer |
| `copy/tells.md` | at the check, or when a page "reads as AI" | what gives model copy away, the fix for each, what over-correction breeds, what is not a tell |

A single component or a small edit needs only this file.

## The process

1. **Fact sheet first** (`copy/voice.md` § 1). Before a sentence, write down what the brief, the project and any existing site give: what it is, for whom, what they use today, the true difference, numbers with their source, customer words, a limit, the offer. It lives beside the material inventory (`marketing.md` step 2). An empty field stays empty: its section shrinks or goes, and the handoff names what the user must supply.
2. **Voice card** (`copy/voice.md` § 2). Pick one register from `copy/registers.md` by the buyer, the price and the client's real character, and write the card in `.design/record.md`. Never on the page.
3. **Write,** before building sections. Headline, buttons and headings by the five rules below; the rest by `copy/moves.md`; each fact once.
4. **Check** (`copy/voice.md` § 6): `copy-lint.mjs`, the rival's-name test, the read-aloud. The sweep (`base-rules.md` § 13) runs it again.

## The kind

The business kind from `marketing.md` step 1 sets the headline's form, the word budget and the register to try first. Write it in the design record; no markup is needed.

| Kind | Brief | The h1 names | Words per screen at 1440 |
|---|---|---|---|
| software | app, SaaS, AI, developer tool, fintech | the category and the buyer ("Payroll app for restaurant teams") | 60–80; the captured UI says the rest |
| gaming | a game | its name and genre ("Kelpmoor, a co-op sailing game"), or a wordmark over an h1 naming the genre | 60–80 |
| tech | hardware, a tech device | the device and what it does | 60–80 |
| product | any other physical product or brand | the thing and who it's for | about 47 |
| service | people are hired: clinic, law firm, agency, studio, trade | the trade and the place or buyer | about 34 |
| place | people come to it: cafe, bar, restaurant, hotel, shop, gym | what and where, 40 characters at most ("Bakery on Mill Street, Leith") | about 44 |

A maker that also opens its door (a bakery with a web shop) is a place. Pass the kind to the linter as `--kind`; only `gaming` changes its result (a game keeps realm, embark, beacon).

## Five rules

1. **The h1 names the category,** and for a brand nobody knows, the buyer or the place, in 2 to 8 words (the kind table above). Never a riddle, a command, a mood, a question, or a brand line over a plain sub-line. Nothing sits above it: no eyebrow, kicker, pill or badge (CPY-4).
2. **The first screen holds one hard fact:** a number, a place, a price or a date, from the brief. A game's launch date or status counts.
3. **Every heading has a noun that names a thing:** the product, a part of it, the place, a section noun (prices, rooms, menu, opening hours, questions, getting here) or a digit. One brand line a page at most, never the h1: it is the page's one figure of speech or pun, with a fact in the line under it.
4. **Buttons are a verb plus what the visitor gets,** 1 to 5 words: book, buy, order, reserve, try, start, get, download, compare, see, watch, read, find, join, subscribe, sign up, contact, request. A bare noun only where the link opens that thing. Never *Learn more*, *Read more*, *Discover*, *Explore*, *More*, *Click here* (CPY-5, CPY-8); no arrow glued to the label (CPY-3); a form's button is never *Submit* (FRM-5).
5. **Few actions, each with one wording:** at most two in the hero (one on a place), ten different labels a page at most. The main action names the transaction (Book a room, Order a cake, Start a free trial; on a place the booking or order the brief gives, else Get directions) and reads the same wherever it repeats: nav, hero, close. A second action beside it does something different, or isn't there (CPY-5).

## Plain versions

When a line is vague: the category noun first, then one count, place or price from the brief, no figure of speech.

| Vague | Plain |
|---|---|
| "Every shift, sorted" | Shift planning for restaurant teams |
| "Where the city climbs" | Climbing gym with 180 routes in Leipzig-Plagwitz |
| "Come climb" | Day pass 14 €, shoes included |
| "A second read of every word" | AI proofreader for book publishers |

## Headlines and text

- **Hero:** a headline of about seven words and one sentence of about twelve (`marketing.md` § 6), twenty at most. Software, product and service: how it works or the main benefit, one fact or one mechanism, never a row of adjectives. A place: the fact with today's hours, 80 characters at most ("Sourdough, rye and cardamom buns from 7:30, Tuesday to Sunday.").
- **Section headings** name the thing ("Rooms and prices", "Works with your tools") or make a short plain claim ("Pays staff on the same day"), 1 to 6 words, two lines at most. A noun phrase, or a verb with the thing it acts on ("Send invoices from the van"). Never a bare command ("Get started"), a question (FAQ entries aside), a colon heading, or a line that only makes sense after the page. A heading in two fragments ("Twelve rooms. Three ways to stay.") once a page at most.
- **Card titles:** a verb and an object ("Warns about double shifts"), one line, never a coy label ("The market run").
- **Under a heading:** one line to two sentences, 10 to 40 words. A card body 1 or 2 sentences, 25 words at most, with one concrete detail. No paragraph over five lines at 1440. A price does the selling, not a mood heading.
- **Word budgets:** about 80 words in any 900px-tall window at 1440 at most (MKT-1), less by kind (the table above), about 450 visible words a page. Count outside product UI, diagrams and code. Cut in this order: a second sentence under a heading, card bodies to one sentence of 12 to 18 words, a fourth card, a list a picture already shows. Long copy goes to sub-pages.
- **Numbers** sit in sentences with their unit ("4.5 hours a week"), uneven where real (212, 38%). A figure that needs a source gets one, near it or in a footnote.
- **Pictures** stand beside short copy, never in place of it. Every word is live text. No caption that restates or apologises for a picture (AST-12); a `<figcaption>` that carries a real fact on a chart or figure is fine.
- **Punctuation:** no em dashes in visible copy; en dashes only in numeric ranges, 9–17 (CPY-2). No middle-dot meta strings, no decorative status dots (CPY-3). No exclamation marks. Curly quotes and a real ellipsis (CPY-9).
- **Each fact once:** an opening time, a price or an address has one value and one wording, repeated word for word only where it belongs (the hero, the visit block, the footer). A section's last line never restates its heading (CPY-7).
- **Self-check:** read each line aloud to a customer. Is it clear what the product does? If not, rewrite it.

## What may be assumed

- **Claims are never invented** (HON-1): no metric, testimonial, quote, customer logo, review, rating, award, press line or case-study count the user didn't give. Without proof, a strip of plain facts from the brief, an empty slot named in the handoff, or nothing. Zero testimonials is a normal page.
- **Sample data may be authored** (HON-3) inside product UI: rows, names, values at full fidelity, plausible for the locale and generation, listed as sample in the handoff. Never a sample figure presented as a fact about the business, and no "sample" tag or asterisk on the page.
- **Assumed operational facts** (HON-4): on a place, plausible hours and prices for the trade, uneven and in the local currency (3.60, not 4.00), when the brief lacks them. Each carries `data-assumed` on its own element and is listed in the handoff. Nothing derived from them, such as an "Open now" line, is shown. A product or service with no price in the brief shows none, or "Price on request".
- **A coined brand name** when the brief gives none: not a dictionary word, not a business that exists, never one models keep coining (Kestrel, Halcyon, Lumen, Nimbus, Fieldnote, Acme, Nexus: CPY-1). With a search tool, search the name with its trade; if a business in that trade has it, coin another. Person names come only from the brief, or from sample data inside product UI.
- **No placeholders:** no square brackets, lorem ipsum, "your name here", TODO, `{{tokens}}`, no link to `#` or an empty href. Write the real words, or leave the element out. "Coming soon" only for what the brief says is coming.
- **Forms** report success only when a real request stands behind them (HON-2). An unwired form says "This form is not connected yet." and the handoff names the endpoint.

## Contacts the brief does not give

What the brief gives is printed exactly as given. Each kind of contact is separate.

- **Address:** a street and a district only (HON-5): "Elmgatan, Malmö-Möllevången". Never a house number, postcode or coordinates. No street given: the district, or the town; never an invented street. The missing street goes in the handoff.
- **Maps:** no map embed that pins a door. A "Get directions" link opens a map search for the street and district; with only a town, no directions link at all.
- **Phone:** none unless the brief gives one. No `tel:` link, no Call button. A "Request a call" form may stand in.
- **Email and web:** on `.example` (`hello@brand.example`, HON-5). Prefer a button ("Email us") over a printed address. Social links only for accounts the brief gives.
- **Company details:** no register, VAT or tax number, company number or managing director. The legal row holds the brand, the current year, Privacy, Terms, and the credits line when the page shows library photographs (AST-6). Privacy and Terms link to pages that exist (INT-14); on a page that takes sign-ups or payment and has none yet, the handoff names them as missing.
- **Links** go where their label says, a part of the page or a page that exists; never "here", never two labels for one target.
- **Newsletter:** asked once, in or just above the footer, "Subscribe" or "Sign up", an email field only; never in a modal.

## App copy

The same principles, aimed at someone mid-task. The voice goes plain: in app UI the register shows only in empty states, onboarding and the odd confirmation.

- **Labels name their action:** a verb and its object, sentence case. "Archive 3 invoices", not "Confirm"; "Save changes", not "OK" (CPY-8). The button that starts something and the message that confirms it use the same verb.
- **Field labels** sit above the field and say what goes in ("Work email", "Arrival date"); a placeholder is an example, never the label (FRM-1). A hint under the field only for a real constraint ("At least 12 characters").
- **Errors name the problem and the recovery,** next to the field, in the user's terms (FRM-2, CPY-8): "This card has expired. Use another card or update the date." Never "Something went wrong" alone, never an error code alone, never blame ("You entered an invalid…"). A failure keeps everything typed (FRM-3).
- **Empty states teach the next action** (INT-10): what will appear here and the one action that makes it appear. "No invoices yet. Create one, or import a CSV from your old tool." Never only "Nothing here".
- **Confirmations:** silent when the result is visible (INT-9). A destructive action names what goes and whether it can come back: "Delete 'Q3 report'? This removes it for everyone and can't be undone." with buttons "Delete report" and "Cancel", never "Yes" and "No".
- **Status and loading:** "Saving…", then "Saved" only after the save succeeded (HON-2). A wait over a few seconds says what is happening, not "Please wait".
- **One word per concept,** used every time: if it's a "workspace" in the nav it's never a "project" in the dialog. Repeat the product's own nouns; don't cycle synonyms.
- **Numbers and dates** with units and in the user's locale; counts in labels when they help ("Archive 3 invoices").
- **No jokes in errors, payments or anything destructive.** No exclamation marks. No buzzwords in tooltips or onboarding (CPY-1 holds in product UI too).
- **Sample data** in a new build is realistic and listed as sample in the handoff (HON-3); never Jane Doe, John Smith or Acme (CPY-1).

## copy-lint

```
node <skill-dir>/scripts/copy-lint.mjs <file | folder> [more] [--kind <kind>] [--json] [--year <yyyy>]
```

Reads `.html`, `.tsx`, `.jsx` and `.md`/`.txt` drafts; a folder reads its `index.html`. It counts the countable tells in well under a second, no browser. **FAIL** (exit 1): buzzwords, stock phrases and filler openers, placeholder and stock coined names, the rebuttal cadence three times or more (CPY-1); em dashes, and en dashes outside numeric ranges (CPY-2); middle-dot meta strings and arrows glued to labels (CPY-3); eyebrow classes (CPY-4); chatbot or template residue; links to `#`, an empty or `javascript:` href, or an in-page anchor with no target (INT-14). **WARN:** stock action labels (CPY-5, CPY-8), a short line just before an h1 or h2 (suspected CPY-4), proof figures and stat strips (HON-1), devices over budget, virtue words, unsourced authority, vague quantities, essay headings, Title Case headings, shouted capitals, default-cast names, a footer sign-off, a stale year. Fix every FAIL; fix each WARN or keep it and say why in the handoff. Several files at once also print their first headings side by side and the heading phrases they share. `--json` prints `{ findings: [{ id, grade, file, line, evidence, fix }], files, cross }`. Exit 2 is a usage error. The TSX reader is regex-based and misses runtime strings; see the script's header.

What the lint can't count, the rival's-name test and the read-aloud catch (`copy/voice.md` § 6).
