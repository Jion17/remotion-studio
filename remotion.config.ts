import { bundle } from "@remotion/bundler";
import tailwind from "@remotion/tailwind";

export default {
  webpackOverride: (config: any) => {
    // @remotion/tailwind exports a function that wraps webpack config
    return (tailwind as any)(config);
  },
};