"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
// const uuid = require('uuid/v4');
module.exports = sequelize.define("EPAU_EPAU_friend", {
    // EPAU1: {
    //     type: Sequelize.UUID,
    //     references: {
    //         model: 'epaus',
    //         key: 'id',
    //     },
    //     onUpdate:"CASCADE",
    //     onDelete:"CASCADE",
    //     primaryKey:true
    // },
    // EPAU2: {
    //     type: Sequelize.UUID,
    //     references: {
    //         model: 'epaus',
    //         key: 'id',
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


