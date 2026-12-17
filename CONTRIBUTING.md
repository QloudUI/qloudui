# Contributing to QloudUI

Pull requests are welcome. Nobody pushes to `main` directly, maintainers included: every change goes through a pull request and needs one approving review from a maintainer before it merges.

## Run it locally

```
cd desktop
npm ci
npm run dev
```

Open http://localhost:1420/. [desktop/README.md](desktop/README.md) says how to run it as an app and how to run the tests. For the landing page, open `landing.html` through any local web server.

## Making a change

1. Fork the repo and create a branch from `main`.
2. Keep each pull request to one change, and say in the description what it fixes or adds.
3. Check it in a browser before you open the pull request: a narrow and a wide window, light and dark, and keyboard use. Run the tests.
4. Respect `prefers-reduced-motion` and `prefers-reduced-transparency` in anything that moves or blurs.

## Keys and secrets

Never commit an API key, a `.env` file or any credential. Nothing secret belongs in this repo.

## License of contributions

QloudUI is released under the Functional Source License (FSL-1.1-ALv2, see `LICENSE.md`). By opening a pull request you agree that your contribution is licensed under the same terms and that the maintainers may use it in any version of QloudUI, paid versions included.
