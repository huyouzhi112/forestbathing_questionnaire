"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("ownershiprequest",{
    // id: 
    EPAUEmail: Sequelize.STRING, 
    
})