"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("affiliationunit",{
    id: {
        type: Sequelize.UUID,
        defaultValue:Sequelize.UUIDV4,
        primaryKey: true,
      },
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})