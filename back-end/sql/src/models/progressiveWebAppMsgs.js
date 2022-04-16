"use strict";

const Sequelize = require("sequelize");
const sequelize = require("../../database/connection");

module.exports = sequelize.define("progressiveWebAppMsgs", {
  id: {
    type: Sequelize.UUID,
    defaultValue: Sequelize.UUIDV4,
    primaryKey: true,
  },
  userEmail: {
    type: Sequelize.STRING,
    allowNull: false
  },
  userFirstName: {
    type: Sequelize.STRING,
    allowNull: false
  },
  userLastName: { 
    type: Sequelize.STRING,
    allowNull: false
  },
  userType: Sequelize.STRING,
  recipientUserId: {
    type: Sequelize.STRING,
    allowNull: true
  },
  recipientUnitId: {
    type: Sequelize.STRING,
    allowNull: true
  },
  isNew: {
    type: Sequelize.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  message: Sequelize.STRING,
  date: Sequelize.DATE,
  createdAt: Sequelize.DATE,
  updatedAt: Sequelize.DATE,
});
