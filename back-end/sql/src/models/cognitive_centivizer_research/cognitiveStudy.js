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
    end_time:Sequelize.DATE,
    description: Sequelize.TEXT,
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})