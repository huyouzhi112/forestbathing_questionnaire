"use strict";

const { Sequelize, Model,Op } = require('sequelize');
const sequelize = require('../../database/connection');
const friendController = require('../../../controllers/friend')

const uppercaseFirst = str => `${str[0].toUpperCase()}${str.substr(1)}`;

class EPAU extends Model {

}

module.exports = EPAU.init({
  id: {
    type: Sequelize.UUID,
    defaultValue: Sequelize.UUIDV4,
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
    allowNull: false,
    defaultValue: 'EPAU',

  },
  numberOfSubscriptions:{
    type:Sequelize.INTEGER,
    allowNull:false,
    defaultValue:0
  },
  profilePicture: {
    type: Sequelize.UUID,
    references: {
        model: 'photos',
        key: 'id'
    }
},
  createdAt: Sequelize.DATE,
  updatedAt: Sequelize.DATE,

}, { sequelize,paranoid:true, modelName: 'EPAU' });


