"use strict";

const Sequelize = require("sequelize")
const paranoid = require('../../controllers/paranoid-delete-cascade')
const sequelize = new Sequelize(process.env.SQLDATABASE, process.env.DATABASEUSER,process.env.SQLPASS,{
    host:process.env.DATABASE_URL,
    dialect:'mysql',
    logging: false,

    operatorAliases:false
})
// sequelize.sync({alter:true}).then(() => console.log('Completed!'))



module.exports= sequelize;

//may want to switch out for something better instead of global, just to not require multiple times
// global.sequelize = sequelize