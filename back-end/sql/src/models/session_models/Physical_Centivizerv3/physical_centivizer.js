'use strict';
const Sequelize = require('sequelize')
// Change to connection.js to make model active:
const sequelize = require('../../../../database/noConnection')
//const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("physicalCentivizer", {
    id: {
        type: Sequelize.UUID,
        defaultValue:Sequelize.UUIDV4,
        primaryKey: true,
    },
    userId:Sequelize.UUID,
    user_type:Sequelize.STRING,
    hostSocketId:Sequelize.STRING,
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})