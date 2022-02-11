"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')

module.exports= sequelize.define("battleShipEquipment",{
  unitId: {
    type: Sequelize.STRING,
    primaryKey: true,
  },
 createdAt:Sequelize.DATE,
 updatedAt:Sequelize.DATE,
})


