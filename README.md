# Requiem of Everything

Requiem of Everything is an interactive guide to Western classical music. Start with a historical overview and follow connections among composers, major events, works, and orchestration. Explore how orchestras differ across eras, or look up and listen to examples of musical terms.

The repository contains two experiences, served side by side:

| Local route | What to explore |
| --- | --- |
| [`/`](http://localhost:5173/) | V2: follow composers' lives in Variations Through Time, listen to instrument samples in the Concert Hall, and hear examples of musical terms in the Lexicon. |
| [`/legacy/v1/`](http://localhost:5173/legacy/v1/) | The original React app: pan and zoom the Timeline, search or compare composers, browse the Terms glossary, and explore orchestral instruments. |

Both offer English (UK), Afrikaans, Spanish, French, and Polish. The core site does not require an account or API keys.

## Run locally

Use Git and Node.js with npm. **Node 24 LTS is recommended**; Node 20.19+ on the 20.x line and Node 22.13+ on the 22.x line also meet the locked tooling requirements. From the root of your local clone:

```sh
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173/) for V2 or [localhost:5173/legacy/v1/](http://localhost:5173/legacy/v1/) for the original React app. If port 5173 is occupied, use the port Vite prints. Stop the server with **Ctrl+C**.

## Contributing and rebuilding

See the [contribution guide](CONTRIBUTING.md) to report an issue, open your first PR, or find build and test commands. For how the site works, see the [system design](docs/architecture/README.md); for the spec-driven workflow, see the [rebuild brief](docs/specs/rebuild.md).

The [changelog](CHANGELOG.md) records releases and [LICENSE](LICENSE) covers the repository. V2 Home credits separately licensed audio samples and other assets.
