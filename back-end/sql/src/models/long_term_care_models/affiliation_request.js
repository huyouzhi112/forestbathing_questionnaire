"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("affiliationrequest",{
    // id: 
   
    status: Sequelize.STRING, //fulfilled/pending/rejected
    
})