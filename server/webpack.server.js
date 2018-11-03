const path = require('path');
const merge = require('webpack-merge');
const webpackNodeExternals = require('webpack-node-externals');
const { createBabelRule } = require('./webpack.base');

const serverRule = createBabelRule({ node: '8.12' });

const serverConfig = {
  target: 'node',
  node: {
    __dirname: false,
    __filename: false
  },
  entry: path.resolve(__dirname, 'src/index.js'),
  output: {
    filename: 'bundle.js',
    path: path.resolve(__dirname, 'build'),
    hashFunction: 'sha256'
  },
  externals: [
    webpackNodeExternals({
      additionalModuleDirs: [path.resolve(__dirname, '../node_modules')]
    })
  ]
};

module.exports = merge(serverRule, serverConfig);
