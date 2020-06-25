"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports = sequelize.define("cognitiveResearcherRole", {
    researcherId: {
        type: Sequelize.UUID,
        references: {
            model: 'cognitiveresearchers',
            key: 'id'
        }
    },
    adminId: {
        type: Sequelize.UUID,
        references: {
            model: 'admins',
            key: 'id'
        }
    },
    cognitiveStudyId: {
        type: Sequelize.UUID,
        references: {
            model: 'cognitivestudies',
            key: 'id'
        }
    },
    role:{
        type:Sequelize.STRING,
    },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
})