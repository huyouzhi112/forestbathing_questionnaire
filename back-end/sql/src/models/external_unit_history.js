"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../database/connection')
module.exports= sequelize.define("externalunithistory",{
    
    status: Sequelize.STRING, //unused, deployed to affiliation/ deployed to EPAU/ Repair/ Retired/ pickup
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