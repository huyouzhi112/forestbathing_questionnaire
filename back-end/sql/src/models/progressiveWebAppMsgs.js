"use strict";

const Sequelize = require("sequelize");
const sequelize = require("../../../../../database/connection");

module.exports = sequelize.define("progressiveWebAppMsgs", {
  id: {
    type: Sequelize.UUID,
    defaultValue: Sequelize.UUIDV4,
    primaryKey: true,
  },
  userEmail: Sequelize.STRING,
  // username: Sequelize.STRING,
  userFirstName: Sequelize.STRING,
  userLastName: Sequelize.STRING,
  messages: Sequelize.ARRAY,
  date: Sequelize.DATE,
});
