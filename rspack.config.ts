import { rspack, type Configuration } from '@rspack/core';

/** The browser of the runtime is Servo, whose engine is Firefox's. */
const targets = 'Firefox >= 140';

const config: Configuration = {
  entry: { index: './src/main.tsx' },
  output: { path: `${import.meta.dirname}/dist`, publicPath: '/', clean: true },
  target: ['web', 'es2023'],
  devtool: false,
  resolve: { extensions: ['.tsx', '.ts', '.js'] },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        loader: 'builtin:swc-loader',
        options: {
          jsc: {
            // One shared copy of the helpers instead of a copy in every file with a decorator.
            externalHelpers: true,
            parser: { syntax: 'typescript', tsx: true, decorators: true },
            transform: { decoratorVersion: '2023-11', react: { runtime: 'automatic' } },
          },
          env: { targets },
        },
      },
      { test: /\.css$/, type: 'css/auto', loader: '@tailwindcss/webpack' },
    ],
  },
  plugins: [
    new rspack.HtmlRspackPlugin({ template: './index.html' }),
    new rspack.CopyRspackPlugin({ patterns: [{ from: 'public' }] }),
  ],
  devServer: { host: '127.0.0.1', port: 3000, static: { directory: 'public' } },
};

export default config;
