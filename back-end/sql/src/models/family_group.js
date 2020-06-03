"use strict";

const Sequelize = require('sequelize');
const sequelize = require('../../database/connection');

module.exports = sequelize.define('familyGroup', {
  
  name: {
      type: Sequelize.STRING,
      allowNull: false,
      unique: true,
      primaryKey: true,
  },

  description: {
      type: Sequelize.STRING,
  }
}, 
{
  //indices?
});