# Certification Dashboard

| Application | Input | Distribution |
| --- | --- | --- |
| [mobil](mobil/README.md) | Reviewed anonymous dashboard JSON | [GitHub Pages](https://yacanka.github.io/certification-dashboard/) |
| [web](web/README.md) | Internal AW Center export with real project names | Self-contained HTML for restricted Confluence pages |

Each application has its own npm dependencies and lockfile. Use Node.js 22.18+ on the 22.x line or Node.js 24+. Run the documented commands inside the application's directory.

Only `mobil/dist` is published to Pages. The web CI job uses synthetic data. Never commit internal exports or generated HTML to this public repository.
