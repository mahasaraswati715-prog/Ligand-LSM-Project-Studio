
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
  // Entry point
  entry: './src/index.jsx',

  // Output configuration
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'app.[contenthash].js',
    publicPath: '/',
    clean: true
  },

  // File extensions
  resolve: {
    extensions: ['.js', '.jsx']
  },

  // Babel and CSS loaders
  module: {
    rules: [
      {
        test: /\.jsx?$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: [
              '@babel/preset-env',
              ['@babel/preset-react', {
                runtime: 'automatic'
              }]
            ]
          }
        }
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader']
      }
    ]
  },

  // HTML plugin
  plugins: [
    new HtmlWebpackPlugin({
      template: './public/index.html'
    })
  ],

  // Development server
  devServer: {
    port: 3000,
    historyApiFallback: true,

    proxy: [
      {
        context: ['/api'],
        target: 'http://localhost:5000'
      }
    ]
  }
};
