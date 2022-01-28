"use strict";

const Sequelize = require("sequelize");
const sequelize = require("../../database/connection");

module.exports = sequelize.define("progressiveWebAppMsgs", {
  id: {
    type: Sequelize.UUID,
    defaultValue: Sequelize.UUIDV4,
    primaryKey: true,
  },
  createdAt: Sequelize.DATE,
  updatedAt: Sequelize.DATE,
  userEmail: {
    type: Sequelize.STRING,
    allowNull: false
  },
  username: {
    type: Sequelize.STRING,
    allowNull: false
  },
  user_type: Sequelize.STRING,
  userFirstName: {
    type: Sequelize.STRING,
    allowNull: false
  },
  userLastName: { 
    type: Sequelize.STRING,
    allowNull: false
  },
  recipientUsername: { 
    type: Sequelize.STRING,
    allowNull: false
  },
  recipientUserId: {
    type: Sequelize.STRING,
    allowNull: false
  },
  recipientUnitId: {
    type: Sequelize.STRING,
    allowNull: false
  },
  isNew: {
    type: Sequelize.BOOLEAN,
    allowNull: false,
    defaultValue: true
  },
  message: Sequelize.STRING,
  date: Sequelize.DATE,
});
