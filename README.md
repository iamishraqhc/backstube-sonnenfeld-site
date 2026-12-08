# Backstube Sonnenfeld – Website

A small website for a made-up bakery (tutorial example). Plain HTML and CSS, no tools needed.

## Open it
Double-click `index.html`. It opens in your browser. That's it.

## What's where

| File | Page |
|---|---|
| `index.html` | Home |
| `ueber-uns.html` | About us |
| `sortiment.html` | Products & prices |
| `oeffnungszeiten.html` | Opening hours & map |
| `bestellen.html` | Cake pre-order form |
| `impressum.html`, `datenschutz.html` | Legal pages (**placeholders**) |
| `css/style.css` | Colours, fonts, layout (colours are at the very top) |
| `js/main.js` | Language switch, menu, "open now", order form |
| `img/` | The drawn illustrations |

## How to change things

**Text.** Open a page in a text editor (TextEdit in plain-text mode, or VS Code). Every text appears twice:
```html
<span lang="de">Frisch gebacken.</span><span lang="en">Freshly baked.</span>
```
Change the German and the English part.

**Prices.** A price looks like this:
```html
<span class="price" data-price="4.20">4,20&nbsp;€</span>
```
Change **both** numbers. The `data-price` one (with a dot) is what the page actually shows.

**Opening hours.** They appear in three places. Change all of them:
1. the table on `oeffnungszeiten.html`
2. the footer at the bottom of every page
3. the `HOURS` list near the top of `js/main.js` (this drives the "open now" sign and the order form's checks)

**Header and footer.** These are copied into every page. If you change them, change them in all 7 files.

**Christmas banner.** After Christmas, open `index.html` and delete everything from the line `Christmas banner: delete this whole block` down to `end Christmas banner`. In `sortiment.html`, delete the block marked `Christmas: delete this section` and the "Weihnachten" link near the top. You can leave the "Christstollen" option in the order form for next year, or delete its `<option value="stollen" …>` line in `bestellen.html`.

**Photos.** When you have real photos, put them in `img/` and change the file name in the page, e.g. `img/brezel.svg` → `img/brezel.jpg`.

## Before it ever goes online
- Replace the yellow-marked placeholders in the Impressum and Datenschutz pages and have them checked.
- Replace the made-up phone number and email address. The domain `backstube-sonnenfeld.de` may belong to someone real.
- Add the hosting details to the Datenschutz page.
