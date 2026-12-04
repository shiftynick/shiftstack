> Adapted from taste-skill (Leonxlnx/taste-skill, MIT, commit f6b7657), with tells from anti-slop (miqdadbadjuber/anti-slop, MIT, commit 80ff9f6). Modified for ui-craft.

# Copy tells

What makes interface copy read as model-written, with the fix for each. Dated November 2026: the tells move with every model generation, so learn why each one reads as a model rather than memorising the list. One tell proves little; clusters and repetition are the signal. `scripts/copy-lint.mjs` counts the ones that can be counted; its finding id is in brackets (a base-rule id where one covers it).

Severity: **ban** (one is a tell), **cap** (fine once, a tell when repeated), **context** (counts only beside other tells).

## Why it happens

A model picks the phrasing that fits the most pages, and tuning smooths it toward safe, positive, dense prose. The odd true fact gets replaced by a claim that fits any business. So the specific has to come from the input (the brief, the client's words), never from style rules; and every rule that bans a habit needs a positive move beside it, or the model reaches for the nearest substitute.

## First generation: the old tells (mostly avoided now; still checked)

- **Buzzwords** [CPY-1, FAIL]: delve, tapestry, testament to, realm, embark, beacon, multifaceted, paradigm, myriad, plethora, meticulous, intricate, interplay, garner, boasts (for "has"); elevate, unlock, unleash, empower, harness, supercharge, turbocharge, seamless, effortless, cutting-edge, revolutionary, transformative, holistic, next-level, next-generation, world-class, best-in-class, industry-leading, mission-critical, future-proof, game-changer, state-of-the-art, bespoke, synergy, leverage, reimagine, powerful, robust, nestled, unparalleled, unrivalled. Each stands in for a fact: "seamless" for the setup steps, "robust" for the failure case, "powerful" for the figure. A word that is literal for the trade stays: a climbing harness, bespoke tailoring, a seamless knit, an elevated terrace, a game's realm (`--kind gaming`). So does the client's own name (Elevate Pilates) where the logo, the title before its ":" or `og:site_name` writes it: one WARN [CPY-1], kept when the brief gives the name.
- **Stock lines and filler openers** [CPY-1, FAIL]: "In today's fast-paced world", "In today's landscape", "Built for the modern team", "Unlock the power of", "The future of X is here", "Say goodbye to", "Whether you're A or B", "Join thousands of", "Trusted by teams worldwide", "Imagine a world where", "Ready to transform your X?", "Look no further", "one-stop shop", "X made simple", "at your fingertips", "in just a few clicks", "It's not just a X, it's a Y", "Not only X but also Y", "Here's the thing", "Let that sink in", "Read that again", "The takeaway is simple:", "Picture this", "You might be wondering", "We've all been there", "Sound familiar?", "But that's not all", "And that's just the beginning", "In summary,", "All in all,", "The future looks bright", "from X to Y, and everything in between", "no one-size-fits-all".
- **Placeholder names** [CPY-1, FAIL]: Jane Doe, John Smith, Acme, Nexus, anywhere, product UI included; a stock coined name (Kestrel, Halcyon, Lumen, Nimbus, Fieldnote) as the page's own brand in its title or h1.
- **Residue** [copy-residue, FAIL]: "Certainly!", "I hope this helps", "I'd be happy to help", "Let me know if you have any questions", "As of my last update", "[Company Name]", lorem ipsum, `{{tokens}}`, markdown asterisks or `##` on the rendered page, a `[NEED]` left in. The strongest single tell: a conversation or a template pasted into the page.
- **Shapes:** the -ing rider tacked onto a fact (", ensuring a smooth start") [copy-ing-rider]; the question answered at once ("The result? Three hours back.", "So what does this mean for you?") and the colon reveal ("One thing changed: X", "The kicker:", "It's the silent killer of X: Y") [copy-reveal]; "serves as", "stands as", "plays a key role" where "is" or "has" would do [copy-puffery].
- **Punctuation:** any em dash in visible copy, and an en dash outside a numeric range [CPY-2, FAIL]; a spaced hyphen standing in for the dash [CPY-2, WARN]; exclamation marks [copy-exclaim]; emoji as bullets or icons (AST-1); an arrow after a link's or button's words [CPY-3, FAIL]; meta strings joined by middle dots, "Design · Build · Ship" [CPY-3, FAIL].
- **Dead metaphors:** landscape, ecosystem, journey (unless it is travel), "in the X space", hub, "the world of", "where X meets Y", "in the heart of" [copy-puffery]. Name the street or the thing.

## Second generation: the tells now

These look like good copy, which is why they survive review.

- **The house voice** (the meta tell). Warm, wry, modest, a little literary, for every client. Fix: a register from `copy/registers.md`, chosen per client.
- **Invented specifics** (ban, HON-1). "6:12 a.m., from the window of Room 9", "Batch No. 047", "38% fewer re-runs": detail produced as decoration because detail persuades. Fix: the brief's details only; without them, a plainer line. Sample data inside product UI is the one exception (HON-3).
- **The strip of figures** [HON-1, WARN]. A row of three or four figures, each over a one-word label, under the hero or the story, on nearly every model page. Fix: each number in the sentence it proves; a strip only of plain facts the brief gives (a price, the hours, a count). A menu's prices, a timetable and a column of one unit are not strips.
- **The eyebrow** (ban) [CPY-4]. A small label over the heading that announces it: "Features", "How it works", "TRUSTED BY", a pill, an ordinal. A class named eyebrow, kicker or overline FAILs; a short line just before an h1 or h2 in the same parent WARNs. Fix: delete it; if the heading was figurative, the plain label becomes the heading.
- **Two-fragment headings "X. Y."** (cap 1) [copy-two-fragment]. "Twelve rooms. Three ways to stay." Fix: the other heading shapes in `copy/moves.md`: a name with a claim under it, a verb and the thing, a plain sentence. Three or more is the rebuttal cadence [CPY-1, FAIL].
- **The rebuttal cadence** (cap under 3) [CPY-1]. "Not a feature. A platform." Fix: say what it is, once, without the "not" half.
- **Number-pair headings** (cap 0 to 1) [copy-number-pair]. "Four projects, four very different problems." Two unrelated model pages wrote almost exactly this. Fix: say what the section holds.
- **Contrast frames and their substitutes** (cap 2 in all) [copy-contrast]. "Freshness isn't a slogan here." Suppress "not X but Y" and it returns as "rather than", "instead of", "without the". Fix: state the positive fact alone. A buyer's question in the FAQ is not the device. Five or more is the rebuttal cadence [CPY-1, FAIL].
- **Negation runs** (cap 1) [copy-negation]. "No forms, no back-and-forth." Keep one only when each item is a refusal the buyer can check.
- **Virtue words** (ban about ourselves) [copy-virtue]. honest, calm, quiet, actually, genuinely, truly, simply, thoughtful, carefully, intentional, steady, dependable. Fix: show it with an admission or a fact. A page never calls itself honest.
- **The dry closer.** "They hold spoons now." on the end of most paragraphs; the same joke on two unrelated sites. Fix: end on information; the humour moves to the microcopy.
- **The footer sign-off** [copy-footer-signoff]. "Made in Rotterdam, fired at 1,260 degrees." "Every Tuesday since 2019." Fix: the legal row of `copy.md`, nothing else.
- **The name's metaphor run into the ground.** A brand called Kiln that "fires" every section. Fix: once, or never.
- **The origin template.** "In [year], [two first names] found [an old hardware store] and kept [one original detail]." Fix: the brief's real story; with none, no story section.
- **Polished testimonials** [HON-1, INFO]. Always three, each a small story with a number and a punchline. Here there are none unless the brief gives them, word for word.
- **The default cast** [copy-cast, copy-cast-company, WARN]. People: Priya (Raman, Shah, Nair), Daniel or Amara Okafor, Marcus, Dana, Aisha, Lena M., Tomas, Nora, Maya, Mara and Theo, Isla, Ines, Jess, Sarah J., Elara. Companies: Fieldnote, Kestrel, Halcyon, Brightloop, Northwind, Lumen, Nimbus, Apex, Zenith, Vertex. Fix: person names only from the brief; sample names in product UI fit its town and generation; a coined brand is none of these (`copy.md`).
- **The section template.** Eyebrow, claim heading, short lede, three or four cards, every section; "Kind words" over the quotes; step numbers on parallel features [copy-numbered]; a "How it works" of exactly three numbered steps whatever the real process; three pricing tiers whatever the real plans, "Most popular" on the middle one. Fix: shape from the reader's questions (`copy/voice.md` § 3).
- **Stock actions** [CPY-5, CPY-8, WARN]. "Learn more", "Get started", "Book a demo" beside the primary; "Submit", "OK", "Click here" as labels. Fix: one action named for what the visitor gets, or a second that does something different; a verb and its object.
- **Response-time promises** [copy-response-time]. "Within two working days" on site after site. Fix: one, from the brief, worded the same wherever it repeats.
- **"Since [year]"** [copy-since]: once, where it matters, from the brief.
- **Proof figures** [HON-1, WARN]. "3x faster", "10,000+ teams", "98% satisfied": round, neat and unsourced. Fix: only figures the brief gives, with their unit, in a sentence.
- **Perfect evenness.** Every card the same length, every paragraph the same arc [copy-rhythm]. Fix: spend words where the brief knows most; one section may run long, one may be two lines.
- **Microcopy left unwritten.** A hand-tuned hero over a stock form error and a stock thank-you. Fix: write them in the register (`copy/moves.md`, `copy.md` § App copy).
- **Process talk** [copy-reveal]. "This section shows", "Below, you'll find", "Here are 3 reasons", "We've added". The page never talks about itself or about how it was built.
- **The stale year** [copy-stale-year]. A copyright line older than this year.
- **Authority in a costume** (ban) [copy-authority]. "Experts say", "Studies show", "At its core", "What really matters", "The truth is", "Most people think X", "a new era of". An unnamed source or an invented opponent lends weight to a claim nobody can check. Fix: name the source and its figure, or state the claim plainly as the business's own.
- **A product with a mind** (ban) [copy-agency]. "The dashboard understands your team", "the app knows what you need". Fix: what it does ("opens on the three numbers you check each morning"). "The report shows" and "the form submits" are plain verbs, not the tell.
- **Vague quantities** (cap 1) [copy-vague-count]. Countless, numerous, a wide range of, a variety of: the soft form of an invented number. Fix: name the things ("Slack, GitHub and Drive"), or the count from the brief.
- **Essay headings** (ban) [copy-template-heading]. Introduction, Overview, Key takeaways, Final thoughts, Wrapping up, on a page that is not an essay. Fix: name what the section holds. A docs page's Overview is its convention, not the tell.
- **Title Case On Every Word** (cap 1) [copy-title-case]. Headings, card titles and list items capitalised word by word to look official. Fix: sentence case, unless it is the client's house style.
- **Shouted clauses** (ban) [copy-caps]. "WE NEED TO MOVE NOW" inside a sentence, bold on every key term, scare quotes on ordinary words: emphasis laid on top instead of written in. Fix: say why it matters; one bold phrase a section at most.
- **The stock FAQ.** "Is my data secure?", "Can I cancel anytime?", "Do you offer support?" on any product. Fix: the buyer's real objections from the brief, answered flatly (`copy/moves.md` § Prices, FAQ, booking); with none known, no FAQ.
- **Synonym cycling.** The checkout, then the process, then the flow, for one thing. Fix: repeat the clearest word; one word per concept, as in app copy.

## Over-correction: what the rules themselves produce

| Rule applied | Habit it breeds | Counter |
|---|---|---|
| No em dashes | comma splices, full stops only, spaced hyphens | colons, brackets, semicolons where natural |
| No "not X but Y" | "rather than", "instead of", "without the" | count them together; state the positive |
| No hype words | calm vocabulary: quietly, steady, honest, practical | a fact in place of any adjective |
| No eyebrows | the label moved into a pill, a badge or a grey first word of the heading | let the heading name the section |
| Avoid threes | everything in pairs | list as many items as there are |
| Be specific | invented numbers and anecdotes | the fact sheet, or a plainer line |
| Short, punchy sentences | a drumbeat of fragments | one sentence a section may run long |
| End strong | a moral or a quip on every paragraph | end on information |
| Add personality | a joke in every section | a humour budget, spent in the microcopy |
| Vary section length | one huge and one tiny section on every page | length follows the material |
| One rule pack on every page | a new uniform house style | the sameness check across pages |

## Not tells (leave them alone)

Perfect grammar. Plain "is" and "has". "In order to". A transition word on its own. Title case when it is the client's house style. One "no card needed" when it is true. A narrow superlative the brief can prove. A refrain repeated on purpose. A list of three when there are three things. An en dash in a range (9–17, 10–20 €). One dot in a byline. Copy the client wrote themselves: when copy-lint FAILs a word of it, only the user can waive it (a Floor rule), recorded in `.design/waivers.json` with the brief as the reason (`base-rules.md` § 1). Selling on a sales page: persuasion is the genre; the test is whether it stands on facts.
