import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const babel = require('/usr/share/nodejs/@babel/core');

const projectRoot = path.resolve(
  '/working_dir/c_e024ea9c300fb9f5/artifacts/file_generation/ttl=63d/intermediate/natsukage'
);
const distDir = path.join(projectRoot, 'dist');
const outputDir = path.resolve(
  '/working_dir/c_e024ea9c300fb9f5/artifacts/file_generation/ttl=63d/output'
);

const orderedModules = [
  'src/types.ts',
  'src/data/worldData.ts',
  'src/state/GameState.ts',
  'src/systems/AudioSystem.ts',
  'src/systems/ProceduralTextures.ts',
  'src/systems/ThreeFallback.ts',
  'src/world/WorldBuilder.ts',
  'src/systems/AtmosphereSystem.ts',
  'src/systems/PlayerController.ts',
  'src/ui/UIManager.ts',
  'src/main.ts'
];

fs.mkdirSync(distDir, { recursive: true });
fs.mkdirSync(outputDir, { recursive: true });

const compiledChunks = [];

for (const relPath of orderedModules) {
  const fullPath = path.join(projectRoot, relPath);
  const rawTs = fs.readFileSync(fullPath, 'utf8');

  // 1. Compile each TypeScript module via Babel preset-typescript to verify syntax & types
  const result = babel.transformSync(rawTs, {
    filename: fullPath,
    presets: [['/usr/share/nodejs/@babel/preset-typescript', { allExtensions: true }]],
    comments: false
  });

  if (!result || typeof result.code !== 'string') {
    throw new Error(`Failed to compile TypeScript module: ${relPath}`);
  }

  // Save modular compiled JS in dist/
  const outJsPath = path.join(distDir, relPath.replace(/\.ts$/, '.js'));
  fs.mkdirSync(path.dirname(outJsPath), { recursive: true });
  fs.writeFileSync(outJsPath, result.code, 'utf8');

  // Strip ES module import/export keywords for the self-contained single-file Canvas bundle
  const inlineReady = result.code
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^\s*export\s+\{[^}]*\};?\s*$/gm, '')
    .replace(/^\s*export\s+(class|function|const|let|var)\s+/gm, '$1 ');

  compiledChunks.push(`// --- MODULE: ${relPath} ---\n${inlineReady}`);
}

const cssContent = fs.readFileSync(path.join(projectRoot, 'src/styles/main.css'), 'utf8');
const htmlTemplate = fs.readFileSync(path.join(projectRoot, 'index.html'), 'utf8');

const bundledJs = `(function() {\n"use strict";\n${compiledChunks.join('\n\n')}\n})();`;

const standaloneHtml = htmlTemplate
  .replace(
    '<link rel="stylesheet" href="/src/styles/main.css" />',
    `<style>\n${cssContent}\n</style>`
  )
  .replace(
    '<script type="module" src="/src/main.ts"></script>',
    `<script>\n${bundledJs}\n</script>`
  );

const distHtmlPath = path.join(distDir, 'index.html');
const canvasHtmlPath = path.join(outputDir, 'natsukage.html');

fs.writeFileSync(distHtmlPath, standaloneHtml, 'utf8');
fs.writeFileSync(canvasHtmlPath, standaloneHtml, 'utf8');

console.log(`Successfully compiled ${orderedModules.length} TypeScript modules.`);
console.log(`Generated production bundle: ${canvasHtmlPath} (${standaloneHtml.length} bytes)`);
