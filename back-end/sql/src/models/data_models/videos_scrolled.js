"use strict";
/*
Session ID (PK, FK)
Numeric ID (PK) - tracking number of videos
Time Stamp 
Video ID


*/ 
const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("scrolledVideo",{
    id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },

    session_id: {
        type: Sequelize.UUID,
        primaryKey: true,
    },
    
    time_stamp: Sequelize.DATE,

    // video_id: {
    //     type: Sequelize.UUID,
    // },

    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})