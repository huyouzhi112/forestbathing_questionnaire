"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../database/connection')
module.exports = sequelize.define("physicalUnitManager", {
  id: {
    type: Sequelize.STRING,
    primaryKey: true,
  },
  managerType: Sequelize.STRING,
  managerEmail: Sequelize.STRING,
  managerPhone: Sequelize.STRING,
  managerId: Sequelize.STRING,
  createdAt: Sequelize.DATE,
  updatedAt: Sequelize.DATE,
  currentUserId: { type: Sequelize.STRING, allowNull: true },
  currentUserType: { type: Sequelize.STRING, allowNull: true },
});