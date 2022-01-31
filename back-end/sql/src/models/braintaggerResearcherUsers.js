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
    first_name: {
      type: Sequelize.STRING,
      allowNull: false
    },
    middle_name: Sequelize.STRING,
    last_name: {
      type: Sequelize.STRING,
      allowNull: false
    },
    job_title: Sequelize.STRING,
    organization: Sequelize.STRING,
    profilePicture: {
      type: Sequelize.UUID,
      references: {
          model: 'photos',
          key: 'id'
      }
    },
    phone: {
      type: Sequelize.STRING,
      allowNull:true
    },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
  },
  { sequelize, modelName: "braintaggerResearcherUsers" }
);
