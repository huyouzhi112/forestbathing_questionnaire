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
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("pedal",{
    id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },

    game_id:{
        type: Sequelize.UUID,
        primaryKey: true,
    },

    time_stamp: Sequelize.DATE,
    pedalling_rate: Sequelize.DOUBLE,
    playback_rate: Sequelize.DOUBLE,

    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})