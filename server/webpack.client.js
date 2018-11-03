const path = require('path');
const merge = require('webpack-merge');
const { createBabelRule } = require('./webpack.base');

const browserRule = createBabelRule({
  browsers: [
    'last 2 Chrome versions',
    'last 2 Firefox versions',
    'last 2 Safari versions',
    'last 2 Edge versions'
  ]
});

const clientConfig = {
  entry: path.resolve(__dirname, 'src/client/client.js'),
  output: {
    filename: 'bundle.js',
    path: path.resolve(__dirname, 'public'),
    hashFunction: 'sha256'
  }
};

module.exports = merge(browserRule, clientConfig);
