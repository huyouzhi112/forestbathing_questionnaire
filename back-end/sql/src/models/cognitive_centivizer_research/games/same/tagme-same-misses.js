"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../../database/connection')

module.exports = sequelize.define("tagme-same-miss", {
    cognitiveCentivizerId: {
        type: Sequelize.UUID,
        references: {
            model: 'tagme-sames',
            key: 'id'
        },
        primaryKey: true
    },
    trialNum:{
        type: Sequelize.INTEGER,
        // references: {
        //     model: 'tagme-same-trials',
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


