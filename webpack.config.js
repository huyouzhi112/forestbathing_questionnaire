const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
    entry:  "./src/index.js",
    output: {
        path: path.resolve(__dirname, "dist"),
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
                test: /\.(png|jp(e*)g|svg|gif)$/,
                use: ['file-loader'],
            },
            {
                test: /\.svg$/,
                use: ['@svgr/webpack'],
            },
            {   
                test: /\.?js$/,
                include: [
                    path.resolve(__dirname, "node_modules/react-native-vector-icons")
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
            template: "./public/index.html",
        }),
    ],
    watch: false,
    mode: "production",

    resolve: {
        alias: {
        'react-native$': 'react-native-web',
        },
    },
    devtool: "source-map",
    output: {
      path: path.resolve(__dirname, 'build')
    }
}