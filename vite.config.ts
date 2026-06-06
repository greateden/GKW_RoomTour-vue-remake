import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import basicSsl from "@vitejs/plugin-basic-ssl";

const lifecycleEvent = process.env.npm_lifecycle_event ?? "";
const httpsEnabled = process.env.ROOMTOUR_HTTPS === "1" || lifecycleEvent.endsWith(":https");

export default defineConfig({
  plugins: [vue(), ...(httpsEnabled ? [basicSsl()] : [])],
  server: {
    host: "0.0.0.0",
    ...(httpsEnabled ? { https: {} } : {}),
  },
  preview: {
    host: "0.0.0.0",
    ...(httpsEnabled ? { https: {} } : {}),
  },
  resolve: {
    alias: {
      "@": "/src",
    },
  },
});
