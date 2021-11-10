"use strict";

const Sequelize = require("sequelize")
const paranoid = require('../../controllers/paranoid-delete-cascade')
require('dotenv').config({path:__dirname+'/./../../../.env'})
const sequelize = new Sequelize(process.env.SQL_DATABASE, process.env.DATABASE_USER,process.env.SQL_PASS,{
    host:process.env.DATABASE_URL,
    dialect:'mysql',
    logging: false,
    operatorAliases:false
})

// sequelize.sync({alter:true}).then(() => console.log('Completed!'))

module.exports= sequelize;

//may want to switch out for something better instead of global, just to not require multiple times
// global.sequelize = sequelize
