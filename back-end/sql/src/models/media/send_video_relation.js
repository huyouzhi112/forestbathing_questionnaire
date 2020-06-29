"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("send_video_relation",{

    receiverId: {
        type: Sequelize.UUID,
        allowNull:false,
        primaryKey:true,
        onDelete:"CASCADE"
    },
    receiverType:{
        type:Sequelize.STRING,
        allowNull:false,
        primaryKey:true
    },
    message:Sequelize.STRING,
    mediaId : {
        type: Sequelize.UUID,
        references: {
            model: 'videos',
            key: 'id'
        },
        primaryKey:true,
        onDelete:"CASCADE"
    },
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
},{paranoid:true})