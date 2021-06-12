"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../../database/connection')

module.exports = sequelize.define("tagme-coda-trial", {
    cognitiveCentivizerId: {
        type: Sequelize.UUID,
        references: {
            model: 'tagme-codas',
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
    discCond: Sequelize.STRING,
    word: Sequelize.STRING,
    picture: Sequelize.STRING,
    // foreign key referenece to tag-me-name.js
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
})


