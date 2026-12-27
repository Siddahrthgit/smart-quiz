import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "dia4ai-web-staging",
    entrypoint: "./worker/index.ts",
    compatibilityDate: "2026-12-27",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/api", "/api/*", "/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      API: bindings.worker({ worker: "dia4ai-api-staging" }),
    },
  }),
});
