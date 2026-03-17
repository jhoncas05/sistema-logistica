const HtmlWebpackPlugin = require('html-webpack-plugin');
const path              = require('path');

module.exports = {
  entry: './src/index.tsx',
  mode:  'production',
  devServer: {
    port:               3000,
    historyApiFallback: true,
  },
output: {
  path: path.resolve(__dirname, 'dist'),
  publicPath: '/',
  filename: 'bundle.js',
},
  resolve: {
    extensions: ['.tsx', '.ts', '.js'],
  },
  module: {
    rules: [
      {
        test:    /\.(ts|tsx)$/,
        loader:  'ts-loader',
        exclude: /node_modules/,
      },
      {
        test: /\.css$/,
        use:  ['style-loader', 'css-loader'],
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './public/index.html',
    }),
  ],
};