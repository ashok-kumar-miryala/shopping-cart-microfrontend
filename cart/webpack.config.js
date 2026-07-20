const path = require('path');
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
    port: 3002,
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
     * ModuleFederationPlugin Configuration for Cart (Remote)
     *
     * name: Unique identifier for this federated module
     * filename: Entry point exposed to host and other remotes
     * exposes: Components/modules this app exposes to shell and other remotes
     *   - './CartView': Lazy-loaded component for displaying cart items
     *   - './store': Redux store configuration for cart module
     *
     * shared: Dependencies shared with host and other remotes
     *   - react & react-dom as singletons to avoid duplication
     *   - redux dependencies as singletons for unified state management
     */
    new ModuleFederationPlugin({
      name: 'cart',
      filename: 'remoteEntry.js',
      exposes: {
        './CartView': './src/components/CartView.jsx',
        './CartDrawer': './src/components/CartDrawer/CartDrawer.jsx',
        './CartWidget': './src/components/CartWidget/CartWidget.jsx',
        './store': './src/store/index.js',
      },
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
        axios: {
          singleton: true,
          requiredVersion: '^1.6.2',
          strictVersion: false,
        },
      },
    }),
  ],
};
