import resolve from '@rollup/plugin-node-resolve';
import terser from '@rollup/plugin-terser';
import replace from '@rollup/plugin-replace';
import typescript from '@rollup/plugin-typescript';
import { readFileSync } from 'fs';

const BUILD_VERSION = JSON.parse(readFileSync('./package.json', 'utf-8')).version;
const BUILD_TIMESTAMP = new Date().toISOString().replace(/[:.T]/g, '-').substring(0, 16);

export default {
  input: 'src/air-quality-card.ts',
  output: {
    file: 'dist/ha-air-monitor-card.js',
    format: 'iife',
    inlineDynamicImports: true,
    sourcemap: true,
    name: 'AirQualityCard',
    generatedCode: 'es2015',
  },
  plugins: [
    replace({
      __BUILD_TIMESTAMP__: JSON.stringify(BUILD_TIMESTAMP),
      __BUILD_VERSION__: JSON.stringify(BUILD_VERSION),
      preventAssignment: true,
    }),
    resolve(),
    typescript(),
    terser({
      format: { comments: false },
      mangle: { keep_classnames: true, keep_fnames: true, properties: false },
      compress: { defaults: false, drop_console: false },
    }),
  ],
};
