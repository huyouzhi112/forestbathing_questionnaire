"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("participant_game_state",{
studyId: {
  type: Sequelize.UUID,
  references: {
      model: 'cognitiveStudies',
      key: 'id'
  },
  allowNull:false,
  primaryKey: true
},
  participantNumber: {
    type: Sequelize.STRING,
    allowNull: false,
    defaultValue: null,
    primaryKey: true,
    autoIncrement: false,
    comment: null,
    field: "participantNumber"
  },
  sessionNumber: {
    type: Sequelize.STRING,
    allowNull: false,
    defaultValue: null,
    primaryKey: true,
    autoIncrement: false,
    comment: null,
    field: "sessionNumber"
  },
  TagMeQuick600: {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: "0",
    primaryKey: false,
    autoIncrement: false,
    comment: null,
    field: "TagMeQuick600"
  },
  TagMeQuick800: {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: "0",
    primaryKey: false,
    autoIncrement: false,
    comment: null,
    field: "TagMeQuick800"
  },
  TagMeWhere700: {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: "0",
    primaryKey: false,
    autoIncrement: false,
    comment: null,
    field: "TagMeWhere700"
  },
  TagMeWhere800: {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: "0",
    primaryKey: false,
    autoIncrement: false,
    comment: null,
    field: "TagMeWhere800"
  },
  TagMeBigger800: {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: "0",
    primaryKey: false,
    autoIncrement: false,
    comment: null,
    field: "TagMeBigger800"
  },
  TagMeBigger1000: {
    type: Sequelize.INTEGER,
    allowNull: true,
    defaultValue: "0",
    primaryKey: false,
    autoIncrement: false,
    comment: null,
    field: "TagMeBigger1000"
  },
  order: {
    type: Sequelize.TEXT,
    allowNull: true,
    primaryKey: false,
    field: "order"
  },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
}, {
  tableName: 'participant_game_state'
})