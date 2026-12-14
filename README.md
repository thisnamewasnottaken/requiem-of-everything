# Requiem of Everything

Requiem of Everything is an interactive guide to Western classical music. Start with a historical overview and follow connections among composers, major events, works, and orchestration. Explore how orchestras differ across eras, or look up and listen to examples of musical terms.

The repository contains two experiences, served side by side:

| Local route | What to explore |
| --- | --- |
| [`/`](http://localhost:5173/) | V2: follow composers' lives in Variations Through Time, listen to instrument samples in the Concert Hall, and hear examples of musical terms in the Lexicon. |
| [`/legacy/v1/`](http://localhost:5173/legacy/v1/) | The original React app: pan and zoom the Timeline, search or compare composers, browse the Terms glossary, and explore orchestral instruments. |

Both offer English (UK), Afrikaans, Spanish, French, and Polish. The core site does not require an account or API keys.

## How Requiem is built

GitHub Pages serves the site as files, and your browser runs the interactive views. Requiem has no application server and doesn't store user data on its hosting. The site comes with the musical and historical data needed for the core experience: Variations Through Time places composers and events in time and geography, the Concert Hall lets you compare orchestras, and the Lexicon explains musical terms with examples.

The current experience opens at `/`. Each major rebuild keeps the outgoing experience at a numbered `/legacy/vN/` address, so you can compare how successive versions interpret the same [first principles](docs/principles/README.md). If future versions add accounts or saved progress, your data stays in a service you control. Any future AI features use a provider or key you supply.

For a closer look, see the [system design and architecture model](docs/architecture/README.md), [original app architecture](ARCHITECTURE.md), and [decision records](docs/adr/README.md).

## Run locally

Use Git and Node.js with npm. **Node 24 LTS is recommended**; Node 20.19+ on the 20.x line and Node 22.13+ on the 22.x line also meet the locked tooling requirements. From the root of your local clone:

```sh
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173/) for V2 or [localhost:5173/legacy/v1/](http://localhost:5173/legacy/v1/) for the original React app. If port 5173 is occupied, use the port Vite prints. Stop the server with **Ctrl+C**.

## Contributing and rebuilding

See the [contribution guide](CONTRIBUTING.md) to report an issue, open your first PR, or find build and test commands. For the spec-driven workflow, see the [rebuild brief](docs/specs/rebuild.md).

The [changelog](CHANGELOG.md) records releases and [LICENSE](LICENSE) covers the repository. V2 Home credits separately licensed audio samples and other assets.
