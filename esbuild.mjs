import { build } from "esbuild";

await build({
  entryPoints: ["src/extension.ts"],
  outfile: "dist/extension.js",
  bundle: true,
  platform: "node",
  format: "cjs",
  target: "node20",
  // vscode 모듈은 VS Code가 실행할 때 직접 넣어줌
  external: ["vscode"],
  sourcemap: true,
  logLevel: "info",
});
