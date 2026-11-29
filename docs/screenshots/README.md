# Home page redesign screenshots

Captured with headless Chrome against the real Sock Shop backends (catalogue, carts,
user, and the rest of the `baseline` stack). Desktop shots use a 1440x900 viewport and
mobile shots use 390x844. The images were compressed with pngquant. `after-desktop.png`
was also scaled to 75% (1080px wide) to stay under 500 KB.

| File | What it shows |
| --- | --- |
| `before-desktop.png` | Original home page (baseline image `weaveworksdemos/front-end:0.3.12`), full page, desktop. |
| `before-mobile.png` | Original home page, full page, mobile. On phones the original hides the nav and cart button. |
| `after-desktop.png` | Redesigned home page, full page, desktop: hero with CTAs and live product collage, category chips from `/tags`, an 8-item featured grid from `/catalogue?size=8`, value props, a sock club CTA, and the restyled footer. |
| `after-mobile.png` | Redesigned home page, full page, mobile: one-column hero, swipeable chips, a 2-column product grid, and the cart button kept visible in the sticky header. |
| `login-modal.png` | The shared login modal (from `topbar.html`) opened from the home page, with credentials entered. |
| `logged-in.png` | After logging in as `user`: the top bar shows "Logged in as User Name" and Logout, the Account tab appears, and the basket count shows the user's cart. |
| `added-to-cart.png` | After clicking "Add to cart" on a product card: a toast confirms the item and the basket count goes up without a page reload. |
| `basket.png` | `basket.html` (unchanged page) reached from the toast's "View cart" link, listing the added item. |
| `mobile-logged-in.png` | Logged-in state on mobile: the top bar shows the user and the sticky header shows the cart count. |
| `mobile-register-modal.png` | The shared register modal opened from the sock club CTA on mobile. |
| `logged-out.png` | After clicking Logout: Login and Register return and the basket count resets to 0. |
