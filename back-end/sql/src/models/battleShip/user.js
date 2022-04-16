"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')

module.exports= sequelize.define("battleShipUser",{
  id: {
    type: Sequelize.UUID,
    defaultValue:Sequelize.UUIDV4,
    primaryKey: true,
  },
  avatar:{
    type: Sequelize.BLOB,
    allowNull:true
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
  age: {
    type: Sequelize.INTEGER,
    allowNull:false
  },
  gender: {
    type: Sequelize.STRING,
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
  deviceId: {
    type: Sequelize.STRING,
    allowNull: true
  },
  groupId:{
    type: Sequelize.STRING,
    allowNull: true
  },
  level:{
    type: Sequelize.STRING,
    defaultValue: '0-1'
  },
  division:{
    type: Sequelize.STRING,
    allowNull: true
  },
 createdAt:Sequelize.DATE,
 updatedAt:Sequelize.DATE,
})


