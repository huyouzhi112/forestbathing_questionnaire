"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
// const uuid = require('uuid/v4');
module.exports = sequelize.define("resident_resident_friend_request", {
    fromFirst:Sequelize.BOOLEAN,
    requestorType: Sequelize.STRING,
    receiverType:Sequelize.STRING,
    status: {
        type: Sequelize.STRING,
    },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,

})


