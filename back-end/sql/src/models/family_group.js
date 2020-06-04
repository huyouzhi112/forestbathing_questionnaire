"use strict";

const Sequelize = require('sequelize');
const sequelize = require('../../database/connection');

module.exports = sequelize.define('familyGroup', {
  
  name: {
      type: Sequelize.STRING,
      allowNull: false,
      validate:{
        len:[3, 30],
        isAlphanumeric: true,
      },
      unique: true,
      primaryKey: true,
  },

  description: {
      type: Sequelize.STRING,
  },

  createdAt:Sequelize.DATE,
  updatedAt:Sequelize.DATE,
}, 
{
  //indices?
});