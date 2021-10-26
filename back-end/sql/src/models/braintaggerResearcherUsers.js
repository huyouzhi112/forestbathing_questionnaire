"use strict";

const { Sequelize, Model, Op } = require("sequelize");
const sequelize = require("../../database/connection");

const uppercaseFirst = (str) => `${str[0].toUpperCase()}${str.substr(1)}`;

class braintaggerResearcherUsers extends Model {}

module.exports = braintaggerResearcherUsers.init(
  {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true,
    },
    username: {
      type: Sequelize.STRING,
      validate: {
        len: [4, 30],
      },
      unique: true,
      allowNull: false,
    },
    salt: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    saltedHash: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    email: {
      type: Sequelize.STRING,
      unique: true,
    },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
  },
  { sequelize, modelName: "braintaggerResearcherUsers" }
);
