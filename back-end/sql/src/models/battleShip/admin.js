"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')

module.exports= sequelize.define("battleShipAdmin",{
  id: {
    type: Sequelize.UUID,
    defaultValue:Sequelize.UUIDV4,
    primaryKey: true,
  },
  email: {
    type: Sequelize.STRING,
    unique: true,
    allowNull: false
  },
  username: {
    type: Sequelize.STRING,
    validate: {
      len: [4, 30]
    },
    unique: true,
    allowNull: false
  },
  salt: {
    type: Sequelize.STRING,
    allowNull: false
  },
  saltedHash: {
    type: Sequelize.STRING,
    allowNull: false
  },
 createdAt:Sequelize.DATE,
 updatedAt:Sequelize.DATE,
})


