"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("cognitiveStudy",{
    id: {
        type: Sequelize.UUID,
        defaultValue:Sequelize.UUIDV4,
        primaryKey: true,
      },
    study_name:Sequelize.STRING,
    start_time:{
        type: Sequelize.DATE,
        allowNull: false
    },
    Location_IRB:Sequelize.STRING,
    Ethics_Protocol_Number:Sequelize.STRING,
    end_time:Sequelize.DATE,
    description: Sequelize.TEXT,
    headResearcherId: {
        type: Sequelize.UUID,
        references: {
            model: 'cognitiveResearchers',
            key: 'id'
        },
        allowNull:false,
    },
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})