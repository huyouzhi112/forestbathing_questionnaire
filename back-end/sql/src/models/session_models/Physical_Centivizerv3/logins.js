'use strict';

/*
Login ID 
User ID
Time Stamp 
Exit Time
*/

const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("login", {
    id: {
        type: Sequelize.UUID,
        defaultValue:Sequelize.UUIDV4,
        primaryKey: true,
    },

    isExternal: Sequelize.BOOLEAN,
    
    time_stamp: Sequelize.DATE,
    exit_time: Sequelize.DATE,

    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})