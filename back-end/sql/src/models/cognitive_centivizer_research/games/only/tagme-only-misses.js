"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../../database/connection')

module.exports = sequelize.define("tagme-only-miss", {
    cognitiveCentivizerId: {
        type: Sequelize.UUID,
        references: {
            model: 'tagme-onlies',
            key: 'id'
        },
        primaryKey: true
    },
    trialNum:{
        type: Sequelize.INTEGER,
        // references: {
        //     model: 'tagme-only-trials',
        //     key: 'trialNum'
        // },
        primaryKey:true,
    },
    id:{
        type:Sequelize.INTEGER,
        primaryKey:true
    },
    time: Sequelize.DATE,
    interactionType: Sequelize.STRING,
    scoreChange: Sequelize.INTEGER,

    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
})


