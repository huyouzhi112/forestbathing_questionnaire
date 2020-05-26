"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("physicalCentivizerExternalEvent",{
    guest_id:Sequelize.STRING,
    timestamp:Sequelize.DATE,
    elaspedTime:Sequelize.INTEGER,
    typeOfInteraction:Sequelize.STRING,
    interaction:Sequelize.STRING,
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})