"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("affiliationunithistory",{
    
    status: Sequelize.STRING, //unused, deployed to affiliation/ Repair/ Retired/ pickup
    rented: Sequelize.BOOLEAN,
    bought: Sequelize.BOOLEAN,
    dateReceived: Sequelize.DATE,
    dateReturned: {
      type: Sequelize.DATE,
      allowNull: true
    },   
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})