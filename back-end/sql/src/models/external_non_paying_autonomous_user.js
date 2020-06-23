"use strict";

const { Sequelize, Model,Op} = require('sequelize');
const sequelize = require('../../database/connection');
const friendController = require('../../../controllers/friend')

const uppercaseFirst = str => `${str[0].toUpperCase()}${str.substr(1)}`;


class ENPAU extends Model {
}

module.exports = ENPAU.init({
  id: {
    type: Sequelize.UUID,
    defaultValue: Sequelize.UUIDV4,
    primaryKey: true,
  },

  user_type: {
    type: Sequelize.STRING,
    defaultValue: 'ENPAU',
  },

  username: {
    type: Sequelize.STRING,
    validate: {
      len: [4, 30],
    },
    allowNull: false,
    unique: true,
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
    allowNull: false,
  },

  middle_name: Sequelize.STRING,

  last_name: {
    type: Sequelize.STRING,
    allowNull: false,
  },

  // birth_date: {
  //   type: Sequelize.DATE,
  // },

  // age: {
  //   type: Sequelize.INTEGER,
  //   validate: {
  //     min: -1,
  //     max: 150,
  //   },
  // },

  // gender: Sequelize.STRING,
  profilePicture: {
    type: Sequelize.UUID,
    references: {
        model: 'photos',
        key: 'id'
    }
},
  createdAt: Sequelize.DATE,
  updatedAt: Sequelize.DATE,
}, { sequelize,paranoid:true, modelName: 'ENPAU' });

