import fs from "node:fs";
import path from "node:path";

const REQUIRED_WASM_FILES = [
  "ort-wasm-simd-threaded.wasm",
  "ort-wasm-simd-threaded.mjs",
];

const srcDir = path.join(process.cwd(), "node_modules", "onnxruntime-web", "dist");
const destDir = path.join(process.cwd(), "public", "wasm");

if (!fs.existsSync(srcDir)) {
  console.warn("onnxruntime-web dist folder not found, skipping WASM copy.");
  process.exit(0);
}

fs.mkdirSync(destDir, { recursive: true });

for (const file of REQUIRED_WASM_FILES) {
  const srcFile = path.join(srcDir, file);
  const destFile = path.join(destDir, file);
  if (!fs.existsSync(srcFile)) {
    throw new Error(`Missing required ONNX Runtime WASM asset: ${srcFile}`);
  }
  fs.copyFileSync(srcFile, destFile);
}

console.log("Copied ONNX Runtime WASM assets to public/wasm");
