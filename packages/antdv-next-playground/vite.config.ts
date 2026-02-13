import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import Components from "unplugin-vue-components/vite";
import { AntdvNextResolver } from "@antdv-next/auto-import-resolver";

export default defineConfig({
  plugins: [
    vue(),
    Components({
      dts: "components.d.ts",
      resolvers: [AntdvNextResolver()],
    }),
  ],
});
