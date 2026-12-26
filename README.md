# New Wears

A fashion shop front end built with plain HTML, CSS and JavaScript, with no framework.

![The product list with the shopping cart open](docs/screenshot.png)

## What it does

- Searches products by name
- Filters products by Women, Men and Accessories
- Shopping cart with quantities, colours, sale prices and a running total
- The cart is saved in the browser, so it survives a refresh
- Quick View for each product
- Login and register windows, with a check that both passwords match

## Run it

Open `index.html` in a browser, or start a small local server:

```
python -m http.server
```

Then go to http://localhost:8000.

| File | Job |
|---|---|
| `index.html` | Page content and products |
| `cart.js` | Cart, filters, Quick View and page behaviour |
| `auth.js` | Demo login and register |
| `styles.css` | Design |

## This is a demo

There is no server. Any email and password log you in, there is no checkout, and the contact and
newsletter forms send nothing. The product pictures are simple placeholders.
