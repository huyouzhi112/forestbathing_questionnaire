"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("resident_EPAU_send_photo",{
    receiverType: Sequelize.STRING,
    senderType: Sequelize.STRING,
    message:Sequelize.STRING,
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})