"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../../database/connection')

module.exports = sequelize.define('tagme-engagement-questionnaire', {
    engagementId: {
      type: Sequelize.UUID,
      references: {
        model: 'tagme-engagement',
        key: 'id'
      },
      allowNull:false,
      primaryKey: true
    },
    studyId: {
      type: Sequelize.UUID,
      references: {
          model: 'cognitiveStudies',
          key: 'id'
      },
      allowNull:false,
    },
    sessionNumber: {
      type: Sequelize.STRING(255),
      allowNull: false
    },
    blockNumber: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    orderNumber: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    participantNumber: {
      type: Sequelize.STRING(255),
      allowNull: true
    },
    participantId: {
      type: Sequelize.UUID,
      references: {
          model: 'residents',
          key: 'id'
      },
      primaryKey: true
    },
    name: {
      type: Sequelize.STRING(255),
      allowNull: true
    },
    startTime: {
      type: Sequelize.DATE,
      allowNull: true
    },
    endTime: {
      type: Sequelize.DATE,
      allowNull: true
    },
    rewardCondition: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    engagementQ: {
      type: Sequelize.STRING,
      allowNull: true,
      primaryKey: true
    },
    // This stores a single rating for the given engagementQ
    ratings: {
      type: Sequelize.INTEGER,
      allowNull: true
    }
  });

