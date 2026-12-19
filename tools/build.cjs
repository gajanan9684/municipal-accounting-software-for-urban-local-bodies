const path = require('node:path');
const { buildSync } = require('esbuild');

const root = path.resolve(__dirname, '..');

buildSync({
  absWorkingDir: root,
  entryPoints: ['app/payment-rules.ts'],
  outfile: 'app/payment-domain.cjs',
  bundle: true,
  platform: 'node',
  format: 'cjs',
});

buildSync({
  absWorkingDir: root,
  entryPoints: { app: 'app/ui.jsx' },
  outdir: 'public/assets',
  bundle: true,
  format: 'esm',
  splitting: false,
  platform: 'browser',
  target: ['chrome120'],
  minify: true,
});
