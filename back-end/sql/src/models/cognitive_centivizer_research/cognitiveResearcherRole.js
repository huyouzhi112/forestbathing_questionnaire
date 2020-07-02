"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports = sequelize.define("cognitiveResearcherRole", {
    cognitiveStudyId: {
        type: Sequelize.UUID,
        references: {
            model: 'cognitiveStudies',
            key: 'id'
        },
        primaryKey:true
    },
    researcherId: {
        type: Sequelize.UUID,
        references: {
            model: 'cognitiveResearchers',
            key: 'id'
        },
        primaryKey:true
    },
    role:{
        type:Sequelize.STRING,
    },
    permission_view:{
        type:Sequelize.BOOLEAN,
        allowNull:false
    },
    permission_download:{
        type:Sequelize.BOOLEAN,
        allowNull:false
    },
    permission_edit:{
        type:Sequelize.BOOLEAN,
        allowNull:false
    },
    permission_head_researcher:{
        type:Sequelize.BOOLEAN,
        allowNull:false
    },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
})