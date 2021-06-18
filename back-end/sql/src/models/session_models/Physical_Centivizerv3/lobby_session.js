"use strict";
/*
Session ID (PK)
User ID (FK)
Login ID (FK)
Time Entered 
Exit Time

*/ 
const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("lobby",{
    id: {
        type: Sequelize.UUID,
        defaultValue:Sequelize.UUIDV4,
        primaryKey: true,
    },
    
    isExternal: Sequelize.BOOLEAN,
    
    time_entered: Sequelize.DATE,
    exit_time: Sequelize.DATE,
    
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})