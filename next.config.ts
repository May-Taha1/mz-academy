import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // A stray package-lock.json in the user's home folder made Turbopack infer
  // C:\Users\aaa as the workspace root, which broke the dev-mode React client
  // manifest. Pin the root to this project.
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
