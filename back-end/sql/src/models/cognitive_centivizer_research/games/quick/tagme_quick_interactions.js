"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../../database/connection')

module.exports = sequelize.define("tagme_quick_interaction", {
    cognitiveCentivizerId: {
        type: Sequelize.UUID,
        references: {
            model: 'tagme_quicks',
            key: 'id'
        },
        primaryKey: true
    },
    trialNum:{
        type: Sequelize.INTEGER,
        // references: {
        //     model: 'tagme_quick_trials',
        //     key: 'trialNum'
        // },
        primaryKey:true,
    },
    id:{
        type:Sequelize.INTEGER,
        // defaultValue:Sequelize.INTEGER,
        primaryKey:true
    },
    time:Sequelize.DATE,
    holeId:Sequelize.INTEGER,
    reactionTime:Sequelize.INTEGER,
    moleType:Sequelize.STRING,
    interactionType:Sequelize.STRING,
    scoreChange:Sequelize.INTEGER,

    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
})


