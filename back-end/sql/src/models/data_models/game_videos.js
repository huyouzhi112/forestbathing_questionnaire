'use strict';

/*
Video name
Date created
length???
*/

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("gameVideo",{
    id: {
        type: Sequelize.UUID,
        defaultValue:Sequelize.UUIDV4,
        primaryKey: true,
    },

    name: Sequelize.STRING,

    date_created:{
        type: Sequelize.DATE,
        defaultValue: new Date(Date.now()).toISOString(),
    },

    length: Sequelize.DOUBLE,

    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})