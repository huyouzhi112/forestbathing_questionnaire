"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../../database/connection')

module.exports = sequelize.define('tagme-uwo-clinical-questionnaire', {
    engagementId: {
      type: Sequelize.UUID,
      references: {
        model: 'tagme-uwo-clinical',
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
      primaryKey: true
    },
    sessionNumber: {
      type: Sequelize.STRING(255),
      allowNull: true
    },
    participantNumber: {
      type: Sequelize.STRING(255),
      primaryKey: true
    },
    participantId: {
      type: Sequelize.UUID,
      references: {
          model: 'residents',
          key: 'id'
      },
      allowNull: true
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
    },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
  });

