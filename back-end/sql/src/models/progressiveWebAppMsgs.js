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
  userEmail: Sequelize.STRING,
  username: Sequelize.STRING,
  user_type: Sequelize.STRING,
  userFirstName: Sequelize.STRING,
  userLastName: Sequelize.STRING,
  recipientUsername: Sequelize.STRING,
  message: Sequelize.STRING,
  date: Sequelize.DATE,
});
