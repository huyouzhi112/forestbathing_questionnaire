"use strict";

const Sequelize = require('sequelize');
const sequelize = require('../../../../../database/connection')

module.exports = sequelize.define('tagme-uwo-reliability-trial', {
    cognitiveCentivizerId: {
      type: Sequelize.UUID,
      references: {
        model: 'tagme-uwo-reliabilities',
        key: 'id'
    },
      primaryKey: true
    },
    trialNum: {
      type: Sequelize.INTEGER,
        primaryKey: true
    },
    startTime: {
      type: Sequelize.DATE,
      allowNull: true
    },
    holeIds: {
      type: Sequelize.STRING,
      allowNull: true
    },
    moleTypes: {
      type: Sequelize.STRING,
      allowNull: true
    },
    greaterNumber: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    holeId: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    reactionTime: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    moleType: {
      type: Sequelize.STRING,
      allowNull: true
    },
    interactionType: {
      type: Sequelize.STRING,
      allowNull: true
    },
    scoreChange: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    isCongruent: {
      type: Sequelize.TINYINT,
      allowNull: true
    },
    rule: {
      type:Sequelize.STRING(255),
      allowNull: true
    },
    ruleSwitch: {
        type: Sequelize.BOOLEAN,
        allowNull:true
    },
    holeProb: {
      type:Sequelize.STRING(32),
      allowNull: true
    },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
  });
