"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../../database/connection')

module.exports = sequelize.define("tagme-tune-trial", {
    cognitiveCentivizerId: {
        type: Sequelize.UUID,
        references: {
            model: 'tagme-tunes',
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
    correctResponse: Sequelize.STRING,
    responseKeys: Sequelize.STRING,
    prime: Sequelize.STRING,
    accuracy: Sequelize.INTEGER,
    trialScore: Sequelize.INTEGER,
    target: Sequelize.STRING,
    tune: Sequelize.STRING,
    blockNumber: Sequelize.STRING,
    // foreign key referenece to tag-me-name.js
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
})


