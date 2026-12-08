import type { Config } from "jest";

const config: Config = {
  testEnvironment: "node",
  transform: {
    "^.+\\.tsx?$": ["ts-jest", {
      tsconfig: {
        // relax for tests: no Next.js-specific module resolution needed
        moduleResolution: "node",
        paths: { "@/*": ["./*"] },
      },
    }],
  },
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },
  testMatch: ["**/__tests__/**/*.test.ts"],
  // Do not try to transform node_modules
  transformIgnorePatterns: ["node_modules/(?!(zod)/)"],
};

export default config;
