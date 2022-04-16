"use strict";

const Sequelize = require('sequelize')
// Change to connection.js to make model active:
const sequelize = require('../../../../database/noConnection')
//const sequelize = require('../../../../database/connection')
module.exports = sequelize.define("experientialCentivizerTimeStamp", {
  /// May want to add birthdate, age etc...
  // id: {
  //   type: Sequelize.UUID,
  //   defaultValue: Sequelize.UUIDV4,
  //   primaryKey: true,
  // },
  operation: Sequelize.STRING,
  start_time: Sequelize.DATE,
  end_time: Sequelize.DATE,
  start_coor_x: Sequelize.DOUBLE,
  start_coor_y: Sequelize.DOUBLE,
  start_coor_z: Sequelize.DOUBLE,
  end_coor_x: Sequelize.DOUBLE,
  end_coor_y: Sequelize.DOUBLE,
  end_coor_z: Sequelize.DOUBLE,
  createdAt: Sequelize.DATE,
  updatedAt: Sequelize.DATE,
})