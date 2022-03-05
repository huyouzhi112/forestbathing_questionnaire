"use strict";

const Sequelize = require("sequelize");
const sequelize = require("../../../../../database/connection");

module.exports = sequelize.define(
  "participant_mole_duration_ltc",
  { 
    studyId: {
      type: Sequelize.UUID,
      references: {
        model: "cognitiveStudies",
        key: "id"
      },
      allowNull: false,
      primaryKey: true
    },
    participantNumber: {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: "-1",
      primaryKey: true
    },
    tabletID: {
      type: Sequelize.STRING(255),
      allowNull: true,
      primaryKey: true
    },
    LTCName: {
      type: Sequelize.STRING(255),
      allowNull: false,
      primaryKey: true
    },
    sessionNumber: {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: "-1",
      primaryKey: true
    },
    TagMeQuick: {
      type: Sequelize.INTEGER,
      allowNull: true,
    },
    TagMeOnly: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    TagMeWhere: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    TagMeAgainEasy: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    TagMeAgainMedium: {
      type: Sequelize.INTEGER,
      allowNull: true
    }
  },
  {
    tableName: "participant_mole_duration_ltc",
  }
);

