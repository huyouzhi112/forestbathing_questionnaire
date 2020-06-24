"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("video",{
    id: {
        type: Sequelize.UUID,
        defaultValue:Sequelize.UUIDV4,
        primaryKey: true,
      },
    userId: {
        type: Sequelize.UUID,
        allowNull:false,
    },
    userType:{
        type:Sequelize.STRING,
        allowNull:false
    },
    source: {
        type: Sequelize.STRING,
        allowNull:false
    },
    mediaType:{
        type: Sequelize.STRING,
        allowNull:false,
        defaultValue:"Video"
    },
    mediaLat: Sequelize.DOUBLE,
    mediaLon: Sequelize.DOUBLE,
    description: Sequelize.TEXT,
    dateTaken: Sequelize.DATE,
    title: Sequelize.STRING,
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})