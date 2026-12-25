# Sujith Portfolio

## Google Analytics

The portfolio uses GA4 measurement ID `G-MXDDPEMK7H` by default. To use a
different property, set `VITE_GA_MEASUREMENT_ID` in `.env.local` or in your
hosting provider's build environment, then rebuild and deploy.

Analytics loads in production after the visitor allows it. Visitors can
change their choice using **privacy** in the Contact section. The portfolio
tracks page views, project opens, résumé clicks, and contact and project links.

For a local production check, run `npm run build` and `npm run preview`,
then open the preview URL with `?ga=1` and allow analytics. This sends events
to the configured property. Use GA4 Realtime or DebugView to verify receipt.
Ordinary development and preview visits do not send analytics.

## Development

Run `npm install`, then `npm run dev`. Use `npm run build` for a production
build.

## React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
