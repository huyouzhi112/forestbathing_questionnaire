"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../database/connection')
module.exports= sequelize.define("externalunithistory",{
    
    status: Sequelize.STRING, //unused, deployed to affiliation/ deployed to EPAU/ Repair/ Retired/ pickup
    rented: Sequelize.BOOLEAN,
    bought: Sequelize.BOOLEAN,
    dateReceived: {
        type: Sequelize.DATE,
        allowNull: false
      },
      dateReturned: {
        type: Sequelize.DATE,
        allowNull: false
      },
   
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})