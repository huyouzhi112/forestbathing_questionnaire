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
    epauOwner: Sequelize.UUID, //external unit has epau foreign key; external unit created before its history 
    playedOnBy: Sequelize.UUID, //external unit has ep foreign key; external unit created before its history 
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})