const { merge } = require('webpack-merge');
const common = require('./webpack.common.js');

module.exports = merge(common, {
  mode: 'development',
  devtool: 'cheap-module-source-map',
  output: {
    filename: 'js/[name].js',
    chunkFilename: 'js/[name].chunk.js',
    publicPath: process.env.BASENAME || '/'
  },
  devServer: {
    static: false,
    compress: true,
    historyApiFallback: true,
    host: '0.0.0.0',
    port: 8080,
    open: ['/?auth_debug'],
    client: {
      overlay: true
    }
  },
  module: {
    rules: [
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader']
      }
    ]
  }
});
