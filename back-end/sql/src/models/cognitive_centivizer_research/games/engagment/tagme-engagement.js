"use strict";

const Sequelize = require('sequelize');
const sequelize = require('../../../../../database/connection')

module.exports = sequelize.define('tagme-engagement', {
    id: {
        type:Sequelize.UUID,
        defaultValue:Sequelize.UUIDV4,
        primaryKey:true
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
      type: Sequelize.INTEGER,
      allowNull:false,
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
      allowNull: false
    },
    participantId: {
      type: Sequelize.UUID,
      references: {
            model: 'residents',
            key: 'id'
        },
      primaryKey:true
    },
    name: {
      type: Sequelize.STRING(255),
      allowNull: true
    },
    numHoles: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    numRows: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    moleDuration: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    moleInterval: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    cryDuration: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    holeLayout: {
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
    finalScore: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    language: {
      type: Sequelize.STRING(255),
      allowNull: true
    },
    totalTrials: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    congruentChance: {
      type: Sequelize.FLOAT,
      allowNull: true
    },
    maxMoleNum: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    rewardCondition: {
      type: Sequelize.STRING(36),
      allowNull: true
    },
    nBack: {
      type: Sequelize.INTEGER,
      allowNull: true
    }
  });
