const path = require("path");
const fs = require('fs')
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}

const Sequelize = require('sequelize');
const sequelize = require("./back-end/sql/database/connection.js");
// const sequelize = new Sequelize(process.env.SQL_DATABASE, process.env.DATABASE_USER,process.env.SQL_PASS,{
//     host:process.env.DATABASE_URL,
//     dialect:'mysql',
//     logging: console.log,

//     operatorAliases:false
// })
sequelize.query('SHOW Tables', {
  type: sequelize.QueryTypes.SHOWTABLES
})
.then(result => {
  //console.dir(result, {'maxArrayLength': null})
})

//Adapted from https://stackoverflow.com/a/61758004

const dir = './back-end/sql/src/models' // path to a models' folder

/**
 * Get all the files in a directory recursively
 * @param {String} dir The directory to recursively read
 * @param {Array.String} files The array that will store the resulting paths/filenames
 */
function read_dir(dir,files) {
  const dirents = fs.readdirSync(dir, {withFileTypes: true})
  for (const dirent of dirents) {
    const res = path.resolve(dir, dirent.name);
    if (dirent.isDirectory()) {
      read_dir(res,files);
    } else {
      files.push(res);
    }
  }
}

files = []
read_dir(dir,files)
const db = {}
let one = true
files.filter(function (file) { //Only deals with js files
      return (file.indexOf('.') !== 0)  && (file.slice(-3) === '.js')
    })
    .forEach(function (file) {
      require(file)
      //console.log(file)
      //let model = require(file)
      // let model = sequelize.import(file)
      // db[model.name] = model
      // var toType = function(obj) {
      //   return ({}).toString.call(obj).match(/\s([a-zA-Z]+)/)[1].toLowerCase()
      // }
      //
     // model = new model(Sequelize,DataTypes)
      //(sequelize, DataTypes)
      //if (one) {console.log(model); one = false}
      //db[model._modelOptions.name.plural] = model;
      //if (one) {console.log(db); one = false}
      //console.log(model._modelOptions.name.plural,model.tableName)
    });
//console.log(db);
// Object.keys(db).forEach(function (modelName) {
//       if (db[modelName].associate) {
//         db[modelName].associate(db)
//       }
//     });
//console.log(db);
//console.log(db.braintaggerResearcherProjects)
// db.sequelize = sequelize;
//console.log(db);



sequelize.sync({alter:true}).then(() => console.log('Sync completed!'))
//throw Error('here its used')
