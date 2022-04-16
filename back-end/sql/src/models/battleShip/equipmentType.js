"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')

module.exports= sequelize.define("battleShipEquipmentType",{
  name: {
    type: Sequelize.STRING,
    primaryKey: true,
  },
  coefficient: {
    type: Sequelize.FLOAT,
    defaultValue: 1.0
  },
  bluetoothEnabled: {
    type: Sequelize.BOOLEAN,
    default: false
  },
 createdAt:Sequelize.DATE,
 updatedAt:Sequelize.DATE,
})


