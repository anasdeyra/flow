import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: {
    // Point explicitly to this package's own tsconfig, stopping tsup from
    // walking the filesystem and picking up the NestJS baseUrl config
    resolve: true,
  },
  clean: true,
  sourcemap: true,
  tsconfig: './tsconfig.json',
});
