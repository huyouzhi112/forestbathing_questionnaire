"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("send_video_relation",{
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
    receiverId: {
        type: Sequelize.UUID,
        allowNull:false,
        primaryKey:true
    },
    receiverType:{
        type:Sequelize.STRING,
        allowNull:false,
        primaryKey:true
    },
    videoId : {
        type: Sequelize.UUID,
        references: {
            model: 'videos',
            key: 'id'
        },
        primaryKey:true
    },
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})