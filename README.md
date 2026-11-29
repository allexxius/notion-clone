# Notion

A Notion-inspired personal workspace built with Vue 3 and Vite. Profile details and pages are stored locally in the current browser; there is no remote authentication or database.

## Development

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.

## Project structure

- `src/App.vue` coordinates the authenticated workspace and shared state.
- `src/components/` contains reusable screens and dialogs such as authentication, sidebar, Home, Search, Settings, Share, Trash, and Help.
- `src/composables/` contains cross-component behavior such as theme application.
- `src/data/` contains starter pages and page icon/cover options.
- `src/editor/` contains custom Tiptap nodes for equations and media embeds.
- `src/utils/` contains browser storage and password-hashing helpers.
- `src/style.css` contains the shared application styles.
