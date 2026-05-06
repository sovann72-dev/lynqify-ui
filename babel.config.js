module.exports = {
  presets: [],
  plugins: [
    ['@babel/plugin-transform-flow-strip-types'],
    ['@babel/plugin-proposal-decorators', { legacy: true }],
    ['@babel/plugin-proposal-class-properties', { loose: true }],
    [
      require.resolve('babel-plugin-module-resolver'),
      {
        root: ['./App'],
        extensions: ['.js', '.ts', '.tsx', '.json'],
      },
    ],
  ],
};
