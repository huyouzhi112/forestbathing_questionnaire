"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("physicalCentivizerPedalEvent",{
    guest_id:Sequelize.STRING,
    timestamp:Sequelize.DATE,
    elaspedTime:Sequelize.INTEGER,
    // typeOfInteraction:Sequelize.STRING,// not needed
    // interactionValue:Sequelize.STRING,// not needed
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})