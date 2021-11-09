"use strict";

const Sequelize = require('sequelize')
// Change to connection.js to make model active:
const sequelize = require('../../../../database/noConnection')
//const sequelize = require('../../../../database/connection')
module.exports = sequelize.define("experientialCentivizerSpeedReport", {
  /// May want to add birthdate, age etc...
  // id: {
  //   type: Sequelize.UUID,
  //   defaultValue: Sequelize.UUIDV4,
  //   primaryKey: true,
  // },
  start_time: Sequelize.DATE,
  end_time: Sequelize.DATE,
  speed: Sequelize.DOUBLE,
  inst_end_acceleration: Sequelize.DOUBLE,
  createdAt: Sequelize.DATE,
  updatedAt: Sequelize.DATE,
})