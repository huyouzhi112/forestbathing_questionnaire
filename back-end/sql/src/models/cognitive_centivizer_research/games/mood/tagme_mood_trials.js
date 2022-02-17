"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../../database/connection')

module.exports = sequelize.define("tagme_mood_trial", {
    cognitiveCentivizerId: {
        type: Sequelize.UUID,
        references: {
            model: 'tagme_moods',
            key: 'id'
        },
        primaryKey: true
    },
    trialNum: {
        type: Sequelize.INTEGER,
        primaryKey: true
    },
    startTime: Sequelize.DATE,
    holeIds: Sequelize.STRING,
    moleTypes: Sequelize.STRING,
    scoreChange:Sequelize.INTEGER,
    reactionTime: {
        type: Sequelize.INTEGER,
        primaryKey: true
    },
    interactionType:Sequelize.STRING,
    // game specific fields
    accuracy: Sequelize.STRING,
    trialScore: Sequelize.STRING,
    firstTargetLocation: Sequelize.INTEGER,
    firstTargetExpression: Sequelize.STRING,
    secondTargetLocation: Sequelize.INTEGER,
    secondTargetExpression: Sequelize.STRING,
    responseLocation: Sequelize.INTEGER,
    isSameTargetLocation: Sequelize.BOOLEAN,
    isSameTargetExpression: Sequelize.BOOLEAN,
    isSameDistractorExpression: Sequelize.BOOLEAN,
    isDistractorTrial: Sequelize.BOOLEAN,
    firstDistractorLocation: Sequelize.INTEGER,
    secondDistractorLocation: Sequelize.INTEGER,
    firstDistractorExpression: Sequelize.STRING,
    secondDistractorExpression: Sequelize.STRING,
    isDistractorHit: Sequelize.BOOLEAN,
    targetThere: Sequelize.BOOLEAN,
    attemptNum: Sequelize.INTEGER,
    // foreign key referenece to tag-me-name.js
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
})


