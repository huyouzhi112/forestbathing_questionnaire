"use strict";

const Sequelize = require("sequelize")
const paranoid = require('../../controllers/paranoid-delete-cascade')
const sequelize = new Sequelize(process.env.SQLdatabase, process.env.databaseUser,process.env.sqlPass,{
    host:'localhost',
    dialect:'mysql',
    logging: false,

    operatorAliases:false
})
// sequelize.sync({alter:true}).then(() => console.log('Completed!'))



module.exports= sequelize;

//may want to switch out for something better instead of global, just to not require multiple times
// global.sequelize = sequelize