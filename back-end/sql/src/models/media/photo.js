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
    mediaLat: Sequelize.DOUBLE,
    mediaLon: Sequelize.DOUBLE,
    description: Sequelize.STRING,
    dateTaken: Sequelize.DATE,
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})
console.log('hello')