"use strict";

const Sequelize = require('sequelize');
const sequelize = require('../../../database/connection');

module.exports = sequelize.define('familyGroup', {
  
  group_name: {
      type: Sequelize.STRING,
      primaryKey: true,
      allowNull: false,
  },

  identifier: {
      type: Sequelize.NUMBER,
      primaryKey: true,
  },

  description: {
      type: Sequelize.STRING,
  }
}, 
{
  //indices?
});