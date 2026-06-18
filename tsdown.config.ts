import { defineConfig } from "tsdown"

export default defineConfig({
  // One entry per hook. tsdown mirrors the folder layout under `dist`, so each
  // hook lands in its own file and bundlers can drop the ones you do not use.
  entry: [
    "src/index.ts",
    "src/use-prevent-form-reset/index.ts",
    "src/use-button-form-status-disabling/index.ts",
    "src/use-form-show-toast/index.ts",
    "src/sonner/index.ts",
  ],
  format: "esm",
  dts: true,
  clean: true,
  treeshake: true,
  sourcemap: true,
  // `react` and `sonner` are peer dependencies, so tsdown keeps them external
  // by default — the host app provides them. Nothing to bundle in here.
})
