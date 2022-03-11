"use strict";

const { Sequelize, Model, Op } = require("sequelize");
const sequelize = require("../../../database/connection");

class hamUsers extends Model {}

module.exports = hamUsers.init(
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
    email: {
      type: Sequelize.STRING,
      unique: true,
      allowNull: false // required the email
    },
    salt: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    saltedHash: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    first_name: {
      type: Sequelize.STRING,
    },
    middle_name: Sequelize.STRING,
    last_name: {
      type: Sequelize.STRING,
    },
    profilePicture: {
      type: Sequelize.UUID,
      references: {
          model: 'photos',
          key: 'id'
      }
    },
    // Nickname displays on the leaderboard for BrainTagger Dashboard
    nick_name: {
      type: Sequelize.STRING
    },
    phone: {
      type: Sequelize.STRING,
      allowNull:true
    },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
  },
  { sequelize, modelName: "hamUsers" }
);
