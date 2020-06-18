"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
// const uuid = require('uuid/v4');
module.exports = sequelize.define("resident_resident_friend", {
    // resident1: {
    //     type: Sequelize.UUID,
    //     references: {
    //         model: 'residents',
    //         key: 'id'
    //     },
    //     onUpdate:"CASCADE",
    //     onDelete:"CASCADE",
    //     primaryKey:true
    // },
    // resident2: {
    //     type: Sequelize.UUID,
    //     references: {
    //         model: 'residents',
    //         key: 'id'
    //     },
    //     onUpdate:"CASCADE",
    //     onDelete:"CASCADE",
    //     primaryKey:true
    // },
    description: {
        type: Sequelize.STRING,
    },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,

},{
    paranoid:true,
})


