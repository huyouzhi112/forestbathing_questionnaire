"use strict";

const Sequelize = require('sequelize');
const sequelize = require('../../../database/connection');

module.exports = sequelize.define('EP', {
  
  id: {
    type: Sequelize.UUID,
    defaultValue:Sequelize.UUIDV4,
    primaryKey: true,
  },

  user_type:{
    type: Sequelize.STRING,
    defaultValue: 'EP',
  },

  username: {
    type: Sequelize.STRING,
    validate: {
      len: [4, 30],
    },
    allowNull: false,
    unique: true,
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

  birth_date: {           
    type: Sequelize.DATE,
  },

  age:{
    type: Sequelize.INTEGER,
    validate:{
      min: -1,
      max: 150,
    },
  },

  gender: Sequelize.STRING,
  createdAt:Sequelize.DATE,
  updatedAt:Sequelize.DATE,
}, 
{
  //indices?
});