import type { NextConfig } from "next";
import { NEW_HOST, NEW_PATH } from "./lib/address";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Before the files, because the page of the old address is also at "/"
  rewrites: async () => ({
    beforeFiles: [{ source: "/", has: [{ type: "host", value: NEW_HOST.replaceAll(".", "\\.") }], destination: NEW_PATH }],
    afterFiles: [],
    fallback: [],
  }),
};

export default nextConfig;
