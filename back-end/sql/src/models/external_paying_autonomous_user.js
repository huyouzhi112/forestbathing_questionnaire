"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../database/connection')
// const uuid = require('uuid/v4');
module.exports= sequelize.define("EPAU",{
  id: {
    type: Sequelize.UUID,
    defaultValue:Sequelize.UUIDV4,
    primaryKey: true,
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
  first_name: {
    type: Sequelize.STRING,
    allowNull: false
  },
  middle_name: Sequelize.STRING,
  last_name: {
    type: Sequelize.STRING,
    allowNull: false
  },
  email: {
    type: Sequelize.STRING,
    // unique: true
  },
  user_type: {
    type: Sequelize.STRING,
    allowNull:false,
    defaultValue: 'EPAU',

  },
 createdAt:Sequelize.DATE,
 updatedAt:Sequelize.DATE,

})


