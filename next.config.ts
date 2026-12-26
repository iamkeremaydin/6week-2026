import type { NextConfig } from "next";
import { ARCHIVE_PATH, NEW_HOST, NEW_PATH, OLD_HOST } from "./lib/address";

const isHost = (host: string) => ({ type: "host" as const, value: host.replaceAll(".", "\\.") });

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Before the files, because the old address has the same paths
  rewrites: async () => ({
    beforeFiles: [
      { source: "/", has: [isHost(NEW_HOST)], destination: NEW_PATH },
      { source: "/:file(robots.txt|sitemap.xml)", has: [isHost(NEW_HOST)], destination: `${NEW_PATH}/:file` },
      { source: "/", has: [{ type: "query", key: "archive", value: "1" }], destination: ARCHIVE_PATH },
    ],
    afterFiles: [],
    fallback: [],
  }),
  // Previews and the other names of a deployment stay out of search
  headers: async () => [
    {
      source: "/:path*",
      missing: [isHost(OLD_HOST), isHost(NEW_HOST)],
      headers: [{ key: "X-Robots-Tag", value: "noindex" }],
    },
  ],
};

export default nextConfig;
