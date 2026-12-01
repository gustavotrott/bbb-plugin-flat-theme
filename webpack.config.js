/* eslint-disable @typescript-eslint/no-var-requires */
const CopyWebpackPlugin = require('copy-webpack-plugin');
const path = require('path');

// Two builds of the same plugin: dist/ for BigBlueButton 4.0.5 or later and
// dist/4.0.0/ for 4.0.0 to 4.0.4. Each has its own manifest.json.
const build = (entry, dir) => ({
  entry,
  output: {
    path: path.resolve(__dirname, 'dist', dir),
    filename: 'BbbPluginFlatTheme.js',
    library: 'BbbPluginFlatTheme',
    libraryTarget: 'umd',
    publicPath: '/',
    globalObject: 'this',
  },
  devServer: {
    allowedHosts: 'all',
    port: 4701,
    host: '0.0.0.0',
    hot: false,
    liveReload: false,
    client: {
      overlay: false,
    },
    onBeforeSetupMiddleware: (devServer) => {
      devServer.app.get('/manifest.json', (req, res) => {
        res.sendFile(path.resolve(__dirname, 'manifest.json'));
      });
    },
  },
  module: {
    rules: [
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
      {
        // Icons go inline as data URIs, so the plugin is a single JS file
        test: /\.svg$/,
        type: 'asset/inline',
      },
      {
        test: /\.tsx?$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
    ],
  },
  resolve: {
    extensions: ['.js', '.jsx', '.tsx', '.ts'],
  },
  plugins: [
    new CopyWebpackPlugin({
      patterns: [
        { from: 'manifest.json', to: './' },
      ],
    }),
  ],
});

module.exports = [
  build('./src/index.tsx', ''),
  { ...build('./src/4.0.0/index.tsx', '4.0.0'), devServer: undefined },
];
