# Oakridge Partners — website

A static site that matches visitors to financial products (credit, credit
cards, banking, loans, mortgages, insurance, business services) from a
three-question questionnaire. No backend, database or build step: it runs
on GitHub Pages as-is.

It shares its look with **Praxis by Oakridge** (`praxis.oakridgepartners.ca`),
which handles Oakridge's financial education: black stage, gold for money,
blue for information, and blocks as the unit of counting. The Learn page
shows what Praxis has published and links into it.

```
index.html            Home: the live matcher, categories, how it works
questionnaire.html    The questionnaire (drawn from data/questionnaire.json)
results.html          Matched products, one category at a time
learn.html            Praxis videos, interactive pieces and calculator, plus written guides
guide.html            One written guide (guide.html?slug=...)
about.html, disclosure.html, privacy.html, 404.html

css/style.css         The whole look. Colours are the Praxis tokens at the top.

js/main.js            Site bar, footer and cookie banner for every page
js/analytics.js       Google Analytics, off until the cookie banner is accepted
js/products.js        The category list, and product cards
js/praxis.js          Shows Praxis content on this site
js/home.js, questionnaire.js, results.js, learn.js    One per page
js/utils.js           Small shared helpers

data/products.json         Every listed product: the file you'll edit most
data/questionnaire.json    The questions
data/categories.json       Which answers point to which product categories
data/articles.json         The written guides
data/praxis-snapshot.js    Back-up copy of the Praxis content (see below)
```

## Add or change a product
Edit `data/products.json`. Copy an existing entry and change it.

```json
{
  "id": 10,
  "name": "Example Bank",
  "category": "banking",
  "tagline": "One line on what it is.",
  "description": "One or two sentences.",
  "cta": "Open an account",
  "affiliate": "https://example.com/your-link",
  "features": ["Optional", "short", "bullets"],
  "image": "images/products/example.svg"
}
```

`category` is one of `credit`, `credit-cards`, `banking`, `loans`,
`mortgages`, `insurance`, `business`. `features` and `image` are optional;
without an image the card shows the product's first letter. The counts on
the home page and the blocks in the matcher update by themselves.

A category with no products is not hidden: the results page says nothing is
listed yet and points to the Praxis piece and guide that explain it.

## Change the questionnaire
Add or edit a question in `data/questionnaire.json`, then add each new
option to `data/categories.json` with the categories it should point to.
The first question is also the one shown on the home page.

One answer has a special effect: choosing "Just exploring options" makes
the results page lead each category with the explanation instead of the
products. If you reword that option, change it in `js/results.js` too.

## Change the menu or footer
Edit `NAV` near the top of `js/main.js`. Every page picks it up.

## Change a category's name, blurb or "understand it first" link
Edit `CATEGORIES` at the top of `js/products.js`.

## Praxis content
The Learn page and the home page load the list of videos, interactive
pieces and tools straight from the live Praxis site
(`praxis.oakridgepartners.ca/content.js`), so publishing on Praxis updates
this site with no edit here. If Praxis can't be reached, the copy in
`data/praxis-snapshot.js` is shown instead; refresh it now and then by
following the note at the top of that file.

## Written guides
Edit `data/articles.json`. Each guide's `category` decides which Praxis
piece it links to at the end.

## Fonts
Geist is served from `fonts/`, not from Google, so a page does not wait on
another address before it can show text. Its licence is `fonts/LICENSE.txt`.

## Running locally

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Opening the files directly from disk
won't load the data files.

## Deploying
GitHub Pages serves the `main` branch at `oakridgepartners.ca` (see `CNAME`).

## Data flow
Questionnaire answers are saved in the visitor's own browser
(`localStorage`, key `oakridge_answers`) and read back on the results page.
Nothing is sent to a server.
