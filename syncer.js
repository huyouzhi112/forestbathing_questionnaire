/**
 * This File will create tables in the database for any sequelize models in ./back-end/sql/src/models or its subfolders that do not already have tables.
 */

const path = require("path");
const fs = require('fs')
if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config();
}

const sequelize = require("./back-end/sql/database/connection.js");
const relations = require('./back-end/sql/database/relations');
sequelize.options.logging = console.log;

// Include all relations
relations();

// Include all models in the back-end/sql/src/models folder or subfolders

//Adapted from https://stackoverflow.com/a/61758004
/**
 * Get the filepaths of all files in the directory recursively
 * @param {String} dir The directory to recursively read
 * @param {Array.String} files The array that will store the resulting filepaths
 */
function read_dir(dir,files) {
    const dirents = fs.readdirSync(dir, {withFileTypes: true});
    for (const dirent of dirents) {
        const res = path.resolve(dir, dirent.name);
    if (dirent.isDirectory()) {
        read_dir(res,files);
    } else {
        files.push(res);
    }
    }
}

const dir = './back-end/sql/src/models' // path to a models' folder
let files = [];
read_dir(dir,files);

files.filter(function (file) { //Only deals with js files
        return (file.indexOf('.') !== 0)  && (file.slice(-3) === '.js')
    })
    .forEach(function (file) {
        require(file);
    });

// Two options, comment out one:

// Only add new tables:
sequelize.sync().then(() => {console.log('Done. Any new tables have been created!') ;process.exit();});

// Add new tables and update existing tables:
// WARNING: This can destroy columns and data!
// if (process.env.NODE_ENV !== 'production') {
//     sequelize.sync({alter:true}).then(() => console.log('Sync completed!'));
// }