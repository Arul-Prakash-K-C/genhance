# GenHance Abacus Academy website, giant abacus design

The earlier navy design is in `../genhance-academy-site-classic`.

Svelte 5, Three.js, GSAP and Tailwind CSS, built with Vite.

- `npm install`, then `npm run dev`: work on the site.
- `npm run build`: makes `dist/`. Upload everything in `dist/` to any web host. `dist/index.html` also opens with a double click.
- `npm test`: checks the abacus rules, the game's sums, and that every text has Tamil.
- `src/lib/site.js`: contact details, and the words about the programme, classes and questions.
- `src/lib/tamil.js`: the Tamil for every text. A link that ends in `?lang=ta` opens the site in Tamil.
- `src/lib/enquiry.js`: the enquiry form. It reaches the academy's email through formsubmit.co. The first message from a new web address brings an activation email: press its button once.
- `python prepare_media.py path/to/ffmpeg`: remakes the films and captions from the promo videos.
