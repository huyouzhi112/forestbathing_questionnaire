"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
// const uuid = require('uuid/v4');
module.exports = sequelize.define("EP_resident_friend", {
    // EP1: {
    //     type: Sequelize.UUID,
    //     references: {
    //         model: 'eps',
    //         key: 'id'
    //     },
    //     onUpdate:"CASCADE",
    //     onDelete:"CASCADE",
    //     primaryKey:true
    // },
    // EP2: {
    //     type: Sequelize.UUID,
    //     references: {
    //         model: 'eps',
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


