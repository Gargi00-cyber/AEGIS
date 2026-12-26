import { build } from "esbuild";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
const { outputFiles } = await build({
  stdin: {
    contents:
      'import {createRoot} from "react-dom/client";import Page from "./app/page";createRoot(document.getElementById("root")).render(<Page/>);',
    resolveDir: process.cwd(),
    loader: "tsx",
  },
  bundle: true,
  write: false,
  jsx: "automatic",
  minify: true,
  legalComments: "inline",
  define: {
    "process.env.NEXT_PUBLIC_SUPABASE_URL": "undefined",
    "process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY": "undefined",
    "process.env.NODE_ENV": '"production"',
  },
});
const dir = ".next/static/css";
const css = readdirSync(dir)
  .filter((f) => f.endsWith(".css"))
  .map((f) => readFileSync(dir + "/" + f, "utf8"))
  .join("\n")
  .replace(
    /url\(([^)]*?\.woff2)["']?\)/g,
    (_, url) =>
      "url(data:font/woff2;base64," +
      readFileSync(".next/static/media/" + basename(url)).toString("base64") +
      ")",
  );
const credit = [
  "@fontsource-variable/inter",
  "@fontsource-variable/space-grotesk",
  "react",
  "react-dom",
  "lucide-react",
]
  .map((p) => readFileSync("node_modules/" + p + "/LICENSE", "utf8"))
  .join("\n");
writeFileSync(
  "docs/index.html",
  '<!DOCTYPE html><html lang="en" data-static><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AEGIS | Local workspace</title><style>' +
    css +
    '</style><body><div id="root"></div><script>' +
    outputFiles[0].text +
    "</script><!--" +
    (
      credit +
      "\n" +
      readFileSync("node_modules/zxcvbn/LICENSE.txt", "utf8")
    ).replaceAll("--", "- -") +
    "--></body></html>",
);
