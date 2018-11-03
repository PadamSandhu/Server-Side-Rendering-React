function createBabelRule(targets) {
  return {
    module: {
      rules: [
        {
          test: /\.js$/,
          loader: 'babel-loader',
          exclude: /node_modules/,
          options: {
            babelrc: false,
            configFile: false,
            presets: [
              '@babel/preset-react',
              ['@babel/preset-env', { targets }]
            ]
          }
        }
      ]
    }
  };
}

module.exports = {
  createBabelRule
};
