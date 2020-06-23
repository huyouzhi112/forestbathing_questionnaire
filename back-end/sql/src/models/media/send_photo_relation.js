"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("send_photo_relation",{
    senderId: {
        type: Sequelize.UUID,
        allowNull:false,
        primaryKey:true
    },
    senderType:{
        type:Sequelize.STRING,
        allowNull:false,
        primaryKey:true
    },
    photoId : {
        type: Sequelize.UUID,
        references: {
            model: 'photos',
            key: 'id'
        },
        primaryKey:true
    },
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})