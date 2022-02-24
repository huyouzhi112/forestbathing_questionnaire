const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');

module.exports = {
    entry:  path.join(__dirname, "src", "index.js"),
    output: {
        path: path.join(__dirname, "build"),
        filename: 'index_bundle.js',
        publicPath: '/'
    },
    module: {
        rules: [
            {
                test: /\.?js$/,
                exclude: /node_modules/,
                use: {
                  loader: "babel-loader",
                  options: {
                    presets: ['@babel/preset-env', '@babel/preset-react', 'module:metro-react-native-babel-preset']
                  }
                }
            },
            {
                test: /\.css$/i,
                use: ["style-loader", "css-loader"],
            },
            {
              test: /\.(jpg|jpeg|png|gif|mp3|svg)$/,
              use: ["file-loader"]
            },
            {
                test: /\.svg$/,
                use: ['@svgr/webpack'],
            },
            {   
                test: /\.?js$/,
                include: [
                    path.join(__dirname, "node_modules/react-native-vector-icons")
                ],
                loader: "babel-loader",
                  options: {
                    presets: ['module:metro-react-native-babel-preset']
                  }
              }
        ]
    },
    devServer: {
        historyApiFallback: true,
    },
    plugins: [
        // take the /public/index.html and inject script tag to it.
        // and move that HTML file to the dist folder. 
        // ./public/index.html or ./build/index.html
        new HtmlWebpackPlugin({
            template: './public/index.html',
        }),
        new CopyPlugin({
          patterns: [{
            from: path.resolve(__dirname, 'public', 'asset'),
            to: path.resolve(__dirname, 'build', 'asset')
          }]
        })
    ],
    watch: false,
    mode: "development",
    // performance: {
    //   hints: false,
    //   maxEntrypointSize: 512000,
    //   maxAssetSize: 512000
    // },
    resolve: {
        alias: {
        'react-native$': 'react-native-web',
        },
    },
    devtool: "source-map",
}