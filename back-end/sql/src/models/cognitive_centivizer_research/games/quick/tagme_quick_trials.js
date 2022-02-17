"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../../database/connection')

module.exports = sequelize.define("tagme_quick_trial", {
    cognitiveCentivizerId: {
        type: Sequelize.UUID,
        references: {
            model: 'tagme_quicks',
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

    // foreign key referenece to tag-me-name.js
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
    holeId:Sequelize.INTEGER,
    reactionTime:Sequelize.INTEGER,
    moleType:Sequelize.STRING,
    interactionType:Sequelize.STRING,
    scoreChange:Sequelize.INTEGER,
})


