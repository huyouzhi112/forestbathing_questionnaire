"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("photo",{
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
        defaultValue:"Photo"
    },
    mimeType:{
        type: Sequelize.STRING,
        allowNull:false,
    },
    // private, shared with friends
    privacy:{
        type: Sequelize.STRING,
        allowNull: false
    },
    mediaLat: Sequelize.DOUBLE,
    mediaLon: Sequelize.DOUBLE,
    description: Sequelize.TEXT,
    dateTaken: Sequelize.DATE,
    title: Sequelize.STRING,
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
},{paranoid:true})