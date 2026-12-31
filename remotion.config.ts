import path from "node:path";
import { Config } from "@remotion/cli/config";
import { enableTailwind } from "@remotion/tailwind";

Config.setEntryPoint("./src/index.ts");
Config.setVideoImageFormat("jpeg");
Config.setConcurrency(2);

Config.overrideWebpackConfig((config) => {
  const tw = enableTailwind(config);
  return {
    ...tw,
    resolve: {
      ...tw.resolve,
      alias: { ...(tw.resolve?.alias ?? {}), "@": path.resolve(process.cwd(), "src") },
    },
  };
});
