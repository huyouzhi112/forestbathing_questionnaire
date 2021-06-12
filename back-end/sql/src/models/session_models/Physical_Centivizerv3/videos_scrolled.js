"use strict";
/*
Session ID (PK, FK)
Numeric ID (PK) - tracking number of videos
Time Stamp 
Video ID


*/ 
const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("scrolledVideo",{
    session_id: {
        type: Sequelize.UUID,
        primaryKey: true,
        constraints: false,
    },
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        constraints: false,
    },


    
    time_stamp: Sequelize.DATE,

    // video_id: {
    //     type: Sequelize.UUID,
    // },

    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})