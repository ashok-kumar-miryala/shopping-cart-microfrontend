const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const { ModuleFederationPlugin } = require('webpack').container;

module.exports = {
  entry: './src/index.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].[contenthash].js',
    chunkFilename: '[name].[contenthash].js',
    clean: true,
  },
  devServer: {
    port: 3000,
    historyApiFallback: true,
    hot: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
  },
  module: {
    rules: [
      {
        test: /\.[jt]sx?$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: [
              ['@babel/preset-env', { modules: false }],
              ['@babel/preset-react', { runtime: 'automatic' }],
            ],
          },
        },
      },
      {
        test: /\.module\.css$/,
        use: [
          'style-loader',
          {
            loader: 'css-loader',
            options: {
              modules: true,
            },
          },
        ],
      },
      {
        test: /\.css$/,
        exclude: /\.module\.css$/,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  resolve: {
    extensions: ['.js', '.jsx'],
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  plugins: [
    /**
     * ModuleFederationPlugin Configuration for Shell (Host)
     *
     * name: Unique identifier for this federated module
     * filename: Entry point for remote consumption
     * remotes: Map of remote modules this app will consume
     *   - products@http://localhost:3001/remoteEntry.js
     *   - cart@http://localhost:3002/remoteEntry.js
     *   - checkout@http://localhost:3003/remoteEntry.js
     *
     * exposes: Exports available to other remotes
     * shared: Dependencies shared across all modules to avoid duplication
     *   - react & react-dom as singletons (only one instance per app)
     *   - redux, react-redux as singletons for unified state
     */
    new ModuleFederationPlugin({
      name: 'shell',
      filename: 'remoteEntry.js',
      remotes: {
        products: 'products@http://localhost:3001/remoteEntry.js',
        cart: 'cart@http://localhost:3002/remoteEntry.js',
        checkout: 'checkout@http://localhost:3003/remoteEntry.js',
      },
      exposes: {},
      shared: {
        react: {
          singleton: true,
          requiredVersion: '^19.0.0',
          strictVersion: false,
        },
        'react-dom': {
          singleton: true,
          requiredVersion: '^19.0.0',
          strictVersion: false,
        },
        '@reduxjs/toolkit': {
          singleton: true,
          requiredVersion: '^1.9.7',
          strictVersion: false,
        },
        'react-redux': {
          singleton: true,
          requiredVersion: '^8.1.3',
          strictVersion: false,
        },
        'react-router': {
          singleton: true,
          requiredVersion: '^6.20.0',
          strictVersion: false,
        },
        'react-router-dom': {
          singleton: true,
          requiredVersion: '^6.20.0',
          strictVersion: false,
        },
        axios: {
          singleton: true,
          requiredVersion: '^1.6.2',
          strictVersion: false,
        },
      },
    }),
    new HtmlWebpackPlugin({
      template: './src/index.html',
      filename: 'index.html',
    }),
  ],
};
