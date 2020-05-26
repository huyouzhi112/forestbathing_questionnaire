"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("physicalCentivizerVideoInfo",{
  /// May want to add birthdate, age etc...
    // id: {
    //     type: Sequelize.UUID,
    //     defaultValue:Sequelize.UUIDV4,
    //     primaryKey: true,
    //   },
    timestamp:Sequelize.DATE,
    videoName:Sequelize.STRING,
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})