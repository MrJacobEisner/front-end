# Home page redesign

Only the home page (`public/index.html`) changed. Every other page, and the shared
partials (`topbar.html`, `navbar.html`, `footer.html`) and `client.js`, are untouched.

| Before | After |
| --- | --- |
| ![before desktop](screenshots/before-desktop.jpg) | ![after desktop](screenshots/after-desktop.jpg) |
| ![before mobile](screenshots/before-mobile.jpg) | ![after mobile](screenshots/after-mobile.jpg) |

Flow screenshots: `flow-login-modal.jpg`, `flow-added-to-cart.jpg`,
`flow-mobile-added-to-cart.jpg`, `flow-mobile-login-modal.jpg`.

## What changed

- **New layout** in `public/index.html`:
  - a split hero with a headline, the two main calls to action (catalogue / hot items) and a
    photo mosaic built from real catalogue images;
  - a "Shop by vibe" row of tag chips, filled from `/tags` and linking to `category.html?tags=…`;
  - a "Hot this week" product grid with 8 products from `/catalogue`. Each card shows a
    second image on hover, the tags and the price, an "Add" button, and a low-stock badge
    when `count < 10`;
  - the three original "advantages" as cards, a promo band for the offer of the day, and
    loading skeletons and an error state for the grid.
- **`public/css/home.css`** (new) holds the design tokens (cream / ink / coral palette, Inter
  for body text and Bricolage Grotesque for headings, both from Google Fonts) and all the layout.
  **Every rule is scoped to `body.home`**, so the shared topbar, navbar, footer and
  login/register modals are restyled on the home page only. A unit test enforces the scoping.
- **`public/js/home.js`** (new) replaces the inline script and the Owl carousels. It builds
  cards with DOM APIs, so catalogue data is never injected as raw HTML. Add to cart
  `POST`s to `/cart` without reloading the page, then re-reads `/cart` to update
  `#numItemsInCart` (same text format as `navbar.html`), with a small bump animation and a toast.
- On phones the shared navbar has no toggle button, so the home page shows the nav links in a
  scrollable row under the logo and keeps the cart button visible.
- Accessibility: a skip link, visible focus rings, `aria-label`s on the icon-only add buttons,
  `aria-live` on the grid and the toast, and `prefers-reduced-motion` support. Text meets AA
  contrast (coral `#d2422a` with white text is 4.7:1).
- `client.js` was included twice on the old home page; it is now included once.
- The Owl carousel CSS is no longer loaded on the home page. `owl.carousel.min.js` is still
  loaded because the shared `front.js` calls `owlCarousel()`.

## Unchanged

- The API routes, the shared partials, the login/register/logout functions, the customer menu
  ("Logged in as …", Logout, Account tab) and the strings the e2e tests look for (`WeaveSocks`
  title, `Login`, `0 items in cart`).

## Verification

- `npm test`: 28 passing, 3 pending. This includes the new `test/home_page_test.js`.
- Playwright against the baseline stack (image `sockshop/front-end:redesign`):
  - 8 catalogue cards and 11 tag chips render;
  - an anonymous add to cart changes the count from 0 to 1 without a reload;
  - login as `user` / `password` shows "Logged in as User Name" and the Account tab;
  - after login, add to cart raises the count by 1 and the count survives a reload;
  - the catalogue CTA opens `category.html`, and the basket lists the items;
  - on an iPhone 13 there is no horizontal overflow and add to cart works;
  - there are no page errors.
- `category.html`, `detail.html` and `basket.html` still use the original styling.
