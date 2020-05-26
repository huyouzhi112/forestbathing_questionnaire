"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("physicalCentivizerVideoInfo",{
    //residentId, userId
    guest_id:Sequelize.STRING,
    videoChosen:Sequelize.BOOLEAN,
    timestamp:Sequelize.DATE,
    videoName:Sequelize.STRING,
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})