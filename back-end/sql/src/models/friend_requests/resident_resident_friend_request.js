"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
// const uuid = require('uuid/v4');
module.exports = sequelize.define("resident_resident_friend_request", {
    id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
    },
    fromFirst:Sequelize.BOOLEAN,
    requestorType: Sequelize.STRING,
    receiverType:Sequelize.STRING,
    status: {
        type: Sequelize.STRING,
    },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,

},{
    paranoid:true,
})


