"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../../database/connection')

module.exports = sequelize.define("tagme_again", {

    id:{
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
        // primaryKey: true
    },
    projectId: {
        type: Sequelize.UUID,
        references: {
            model: 'braintaggerResearcherProjects',
            key: 'id'
        },
    },
    sessionNumber: {
        type: Sequelize.STRING,
        allowNull:false,
        // primaryKey: true,
    },
    blockNumber: {
        type: Sequelize.INTEGER,
        allowNull:false,
        // primaryKey: true,
    },
    orderNumber: {
        type: Sequelize.INTEGER,
        allowNull:false,
        // primaryKey: true,
    },
    // participant data
    participantNumber: {
        type: Sequelize.STRING
    },
    participantId: {
        type: Sequelize.UUID,
        references: {
            model: 'residents',
            key: 'id'
        },
        // primaryKey:true
    },


    // game settings
    name: Sequelize.STRING,
    numHoles: Sequelize.INTEGER,
    numRows: Sequelize.INTEGER,
    moleDuration: Sequelize.INTEGER,
    moleInterval: Sequelize.INTEGER,
    cryDuration: Sequelize.INTEGER,
    holeLayout: Sequelize.STRING,
    startTime: Sequelize.DATE,
    endTime: Sequelize.DATE,
    finalScore: Sequelize.INTEGER,
    language: Sequelize.STRING,

    // game specific
    totalTrials: Sequelize.INTEGER,
    nBack: Sequelize.INTEGER,
    maxMoleNum: Sequelize.INTEGER,
    congruentChance: Sequelize.FLOAT,
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
})

