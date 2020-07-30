'use strict';

/*
Pedalling 
Numeric ID (PK)
Game ID (PK, FK) 
Time Stamp
Pedalling Rate
Playback Rate
*/

const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("event",{
    game_id:{
        type: Sequelize.UUID,
        primaryKey: true,
    },
    
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
    },



    time_stamp: Sequelize.DATE,
    playback_rate: Sequelize.DOUBLE,

    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})