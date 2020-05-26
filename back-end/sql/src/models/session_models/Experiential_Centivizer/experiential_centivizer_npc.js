"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')
module.exports = sequelize.define("experientialCentivizerNPC", {
  /// May want to add birthdate, age etc...
  // id: {
  //   type: Sequelize.UUID,
  //   defaultValue: Sequelize.UUIDV4,
  //   primaryKey: true,
  // },
  NPC: Sequelize.STRING,
  start_time: Sequelize.DATE,
  x: Sequelize.DOUBLE,
  y: Sequelize.DOUBLE,
  createdAt: Sequelize.DATE,
  updatedAt: Sequelize.DATE,
})