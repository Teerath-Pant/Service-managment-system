import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  assetsInclude: ["**/*.lottie"],
  server: {
    port: 3002,
    // Reachable from other computers on the same network.
    host: true,
    // The server only trusts this exact origin, so never move to another port.
    strictPort: true,
  },
  resolve: {
    tsconfigPaths: true,
    // One copy of these, also for files coming from packages/web-shared.
    dedupe: ["react", "react-dom", "@tanstack/react-query", "@tanstack/react-router"],
  },
  plugins: [
    devtools(),
    tailwindcss(),
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
    }),
    babel({ presets: [reactCompilerPreset()] }),
    viteReact(),
  ],
});
