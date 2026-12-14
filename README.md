# Requiem of Everything

Requiem of Everything is an interactive guide to Western classical music. Follow composers, works, and world events across time and place, then hear how the orchestra changes from one era to the next.

**[Explore Requiem of Everything](https://thisnamewasnottaken.github.io/requiem-of-everything/)** — no account or API key needed.

![Concert Hall screenshot showing the cello selected on an orchestral seating plan.](docs/rebuild/screenshots/new-hall-cello.png)

Requiem began with a discussion of Verdi’s *Dies Irae* and the lack of a good way to see how his *Requiem* fit its time, differed from other requiems and works of the period, and stood apart from his own earlier music. The site invites you to follow questions like that at your own pace, whether you’re new to classical music or already know it well. That approach comes from the project’s [first principles](.specify/memory/constitution.md).

## What to explore

- **[Variations Through Time](https://thisnamewasnottaken.github.io/requiem-of-everything/river.html):** Search for a composer and trace their life alongside historical events and places.
- **[Concert Hall](https://thisnamewasnottaken.github.io/requiem-of-everything/hall.html):** Compare orchestras across eras and works, and listen to individual instruments.
- **[Lexicon](https://thisnamewasnottaken.github.io/requiem-of-everything/terms.html):** Follow connections between musical terms and hear examples.

The site is available in English (UK), Afrikaans, Spanish, French, and Polish. On smaller phones and tablets, the current experience asks you to rotate to landscape. The Lexicon supports keyboard navigation between related terms, and the Home and Lexicon scenes respond to your device's reduced-motion setting.

## How Requiem is built

GitHub Pages delivers the site as files, including the musical and historical data the core experience needs. The views link to one another and run in your browser, without an application server or user data stored by Requiem. If future versions add saved progress or accounts, your data stays in a service you control; any future AI features use a provider or key you supply.

The current experience opens at the site's root. Each rebuild preserves the previous experience at a numbered `/legacy/vN/` address, so you can compare how different rebuilds interpret the same principles. [Try the original edition](https://thisnamewasnottaken.github.io/requiem-of-everything/legacy/v1/) to see its Timeline, composer comparisons, glossary, and orchestra.

## Contribute

Start with the [contribution guide](CONTRIBUTING.md) to report an issue, propose a change, or find build and test commands. For deeper work:

- **Architecture and design:** [Architecture index](docs/architecture/generated/index.md) · [Architecture reference](docs/architecture/generated/arc42.md) · [V2 design input pack](docs/design-input-pack/v2/README.md) · [Decision records](docs/adr/README.md)
- **Specifications:** [Spec Kit workflow](.specify/README.md) · [Current experience](docs/specs/features/rebuild-v2.md) · [Rebuild spec](specs/001-clean-room-rebuild/spec.md)

### Run locally

Use Git and Node.js with npm (**Node 24 LTS recommended**; see the [supported versions](CONTRIBUTING.md#getting-started)). From your local clone:

```sh
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173/) for the current edition or [localhost:5173/legacy/v1/](http://localhost:5173/legacy/v1/) for the original. If port 5173 is busy, use the address printed by the command. Stop with **Ctrl+C**.

## Credits and license

See [site credits](https://thisnamewasnottaken.github.io/requiem-of-everything/#credits) for acknowledgements and separately licensed assets, and the [fact-check log](public/tools/factcheck-log.md) for sources behind historical corrections. The [repository license](LICENSE) is CC0 1.0; audio samples and other third-party assets can have their own terms. The [changelog](CHANGELOG.md) tracks releases.
