import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { app } from "./src/app.config.ts";

/*
  A Coder Cloud workspace sets HOST, PORT and CODER_CLOUD_ENV before it starts
  the web server, and reaches it through a preview hostname that is not known
  in advance. On a laptop none of them is set, so the server stays on
  localhost and keeps Vite's host check.
*/
const inWorkspace = Boolean(process.env.CODER_CLOUD_ENV);

export default defineConfig({
  plugins: [tailwindcss(), tanstackStart(), react()],
  resolve: { tsconfigPaths: true },
  server: {
    host: process.env.HOST || "127.0.0.1",
    port: Number(process.env.PORT) || app.devPort,
    strictPort: true,
    allowedHosts: inWorkspace ? true : undefined,
  },
});
