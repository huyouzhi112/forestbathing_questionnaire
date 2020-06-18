"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../database/connection')
// const uuid = require('uuid/v4');
module.exports = sequelize.define("streamingCode", {
    id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
    },
    status: {
        type: Sequelize.STRING,
        allowNull: false
    },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,

},{
    paranoid:true,
})


