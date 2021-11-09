"use strict";
// Use this sequelize instance for models that we do not want to create/use now, but still want to keep in the codebase
const Sequelize = require("sequelize")
const sequelize = new Sequelize(process.env.SQL_DATABASE, process.env.DATABASE_USER,process.env.SQL_PASS,{
    host:process.env.DATABASE_URL,
    dialect:'mysql',
    logging: false,

    operatorAliases:false
})

module.exports= sequelize;

