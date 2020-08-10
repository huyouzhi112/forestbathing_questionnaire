"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../database/connection')
module.exports = sequelize.define("physicalUnitHistory", {

  status: Sequelize.STRING, //unused, deployed to affiliation/ deployed to EPAU/ Repair/ Retired/ pickup
  rented: Sequelize.BOOLEAN,
  //bought: Sequelize.BOOLEAN,
  dateReceived: Sequelize.DATE,
  dateReturned: Sequelize.DATE,
  location: Sequelize.STRING,
  ownerType: Sequelize.STRING, // affiliation or EPAU
  // ownerId: Sequelize.UUID, //external unit has epau foreign key; external unit created before its history 
  // epauOwner: Sequelize.UUID, //external unit has epau foreign key; external unit created before its history 
  // maintainedBy: Sequelize.UUID, //can be epau or enpau foreign key
  // playedOnBy: Sequelize.UUID, //external unit has ep foreign key; external unit created before its history 
  createdAt: Sequelize.DATE,
  updatedAt: Sequelize.DATE,
})