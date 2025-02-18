const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const CopyPlugin = require("copy-webpack-plugin");
const Dotenv = require("dotenv-webpack");
const webpack = require('webpack');
module.exports = {
  entry: path.join(__dirname, "src", "index.js"),
  output: {
    path: path.join(__dirname, "build"),
    filename: "[name].[contenthash].js",
    publicPath: "/",
  },
  module: {
    rules: [
      {
        test: /\.?js$/,
        exclude: /node_modules/,
        use: {
          loader: "babel-loader",
          options: {
            presets: [
              "@babel/preset-env",
              "@babel/preset-react",
              "module:metro-react-native-babel-preset",
            ],
          },
        },
      },
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"],
      },
      {
        test: /\.(jpg|jpeg|png|gif|mp3)$/,
        type: "asset/resource",
        //   use: ["file-loader"]  (file-loader is deprecated in webpack 5)
      },
      {
        test: /\.svg$/,
        use: ["@svgr/webpack"],
      },
      {
        test: /\.?js$/,
        include: [
          path.join(__dirname, "node_modules/react-native-vector-icons"),
        ],
        loader: "babel-loader",
        options: {
          presets: ["module:metro-react-native-babel-preset"],
        },
      },
      {
        test: /\.?jsx$/,
        use: {
          loader: "babel-loader",
          options: {
            presets: ["@babel/preset-env", "@babel/preset-react"],
          },
        },
      },
    ],
  },
  devServer: {
    historyApiFallback: true,
  },
  plugins: [
    // take the /public/index.html and inject script tag to it.
    // and move that HTML file to the dist folder.
    // ./public/index.html or ./build/index.html
    new HtmlWebpackPlugin({
      template: "./public/index.html",
    }),
    new CopyPlugin({
      patterns: [
        {
          from: path.resolve(__dirname, "public", "asset"),
          to: path.resolve(__dirname, "build", "asset"),
        },
        {
          from: path.resolve(__dirname, "public", "static"),
          to: path.resolve(__dirname, "build", "static"),
        },
        {
          from: path.resolve(__dirname, "public", "favicon.ico"),
          to: path.resolve(__dirname, "build"),
        },
        {
          from: path.resolve(__dirname, "public", "manifest.json"),
          to: path.resolve(__dirname, "build"),
        },
      ],
    }),
    new Dotenv({
      path: `./src/.env.${process.env.NODE_ENV}`, // Load environment-specific variables
      safe: true,
    }),
    new webpack.ProvidePlugin({
      process: 'process/browser',
    }),
  ],
  watch: false,
  mode: "production",
  // watch: true,
  // mode: "development",
  optimization: {
    moduleIds: "deterministic",
    runtimeChunk: "single",
    splitChunks: {
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: "vendors",
          chunks: "all",
        },
      },
    },
  },
  resolve: {
    alias: {
      "react-native$": "react-native-web",
    },
  },
  devtool: "source-map",
};
