"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../../database/connection')

module.exports = sequelize.define("tagme_where-trial", {
    cognitiveCentivizerId: {
        type: Sequelize.UUID,
        references: {
            model: 'tagme_wheres',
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
    // game specific fields
    highProbHole: Sequelize.INTEGER,
    holeProb: Sequelize.STRING,
    // foreign key referenece to tag-me-name.js
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
    holeId:Sequelize.INTEGER,
    reactionTime:Sequelize.INTEGER,
    moleType:Sequelize.STRING,
    interactionType:Sequelize.STRING,
    scoreChange:Sequelize.INTEGER,
})


