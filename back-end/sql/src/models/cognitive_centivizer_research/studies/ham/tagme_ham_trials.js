"use strict";

const Sequelize = require('sequelize');
const sequelize = require('../../../../../database/connection')

// This model represents the trials of each game played by Healthy Age Mart users.
module.exports = sequelize.define('tagme_ham_trial', {
    cognitiveCentivizerId: {
      type: Sequelize.UUID,
      references: {
        model: 'tagme_hams',
        key: 'id'
    },
      primaryKey: true,
      comment: 'The id of the game in tagme_hams'
    },
    trialNum: {
      type: Sequelize.INTEGER,
        primaryKey: true
    },
    startTime: Sequelize.DATE,
    holeIds: Sequelize.STRING,
    moleTypes: Sequelize.STRING,
    greaterNumber: Sequelize.INTEGER,
    holeId: Sequelize.INTEGER,
    reactionTime: Sequelize.INTEGER,
    moleType: Sequelize.STRING,
    interactionType: Sequelize.STRING,
    scoreChange: Sequelize.INTEGER,
    rule: Sequelize.STRING(255),
    ruleSwitch: Sequelize.BOOLEAN,
    holeProb: Sequelize.STRING(32),
    moleDuration: Sequelize.INTEGER,
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE
  });
