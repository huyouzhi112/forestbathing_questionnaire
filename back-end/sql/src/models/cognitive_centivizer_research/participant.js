"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')

module.exports= sequelize.define("cognitiveParticipant",{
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
  },
  salt: {
    type: Sequelize.STRING,
  },
  saltedHash: {
    type: Sequelize.STRING,
  },
  first_name: {
    type: Sequelize.STRING,
  },
  middle_name: Sequelize.STRING,
  last_name: {
    type: Sequelize.STRING,
  },
  email: {
    type: Sequelize.STRING,
  },
  createdAt:Sequelize.DATE,
  updatedAt:Sequelize.DATE,
})


