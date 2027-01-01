# Contributing to Air Monitor Card

Bug reports, ideas and pull requests are welcome in this repository.

## Building

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run build
```

`npm run build` writes `dist/ha-air-monitor-card.js`. The Marketplace
installs that file, so commit it together with the source change. The version
lives in `package.json` and needs a matching entry in `CHANGELOG.md`. When a
new version reaches `master` and passes the checks, a workflow publishes it as
a GitHub release with that entry as its notes.

## Translations

A translation is one file in `src/locales/`, which declares its own language
name and the card's strings. Copy `src/locales/en.ts`, translate the values,
keep every key and every `{placeholder}`, and register the file in
`src/locales/translations.ts`. The language menu is derived from that list.

Keys you leave out are shown in English.

## Origin

This card is a fork of
[wilsto/air-quality-card](https://github.com/wilsto/air-quality-card), under the
MIT license.
