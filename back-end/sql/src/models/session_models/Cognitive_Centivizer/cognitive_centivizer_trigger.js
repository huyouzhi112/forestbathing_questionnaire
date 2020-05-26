"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("cognitiveCentivizerTrigger",{
    // id: {
    //     type: Sequelize.UUID,
    //     defaultValue:Sequelize.UUIDV4,
    //     primaryKey: true,
    //   },
    trigger:Sequelize.INTEGER,
    time:Sequelize.DATE,
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})