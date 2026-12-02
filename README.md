# Studiogrid release

Production-ready static demonstration of the Studiogrid studio cockpit.

## Validate

```sh
node --check dist/app.js
node release-check.mjs
```

## Serve

Serve `dist/` from any static HTTPS host. The app uses browser-local storage and includes an offline service worker.

## External systems

Banking, transactional email, DATEV API, hardware access and fiscal TSE calls are explicitly simulated until their provider credentials and production backends are connected. The UI never presents those simulations as completed external transactions.
