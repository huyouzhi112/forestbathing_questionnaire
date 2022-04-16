'use strict';

/*
Video name
Date created
length???
*/

const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("gameVideo",{
    id: {
        type: Sequelize.UUID,
        defaultValue:Sequelize.UUIDV4,
        primaryKey: true,
    },

    name: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
    },

    date_created:{
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
    },

    length: Sequelize.DOUBLE,

    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})