"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("photo",{
    id: {
        type: Sequelize.UUID,
        defaultValue:Sequelize.UUIDV4,
        primaryKey: true,
      },
    userId: {
        type: Sequelize.UUID,
        allowNull:true,
    },
    user_type:{
        type:Sequelize.STRING,
        allowNull:true,
    },
    source: {
        type: Sequelize.STRING,
        allowNull:false
    },
    mediaType:{
        type: Sequelize.STRING,
        allowNull:false,
        defaultValue:"Photo"
    },
    mimetype:{
        type: Sequelize.STRING,
        allowNull:false,
    },
    // private, shown to friends, shown to family groups, shown to friends and family, shown to public
    privacy:{
        type: Sequelize.STRING,
        allowNull: false
    },
    originalFileName:{
        type: Sequelize.STRING,
        allowNull: false
    },
    // affiliationId:{
    //     type: Sequelize.UUID,
    //     allowNull:true,
    // },
    affiliationId:{
        type: Sequelize.UUID,
        references: {
            model: 'affiliations',
            key: 'id'
        },
        allowNull:true,
    },
    physicalUnitId:{
        type: Sequelize.UUID,
        references: {
            model: 'physicalUnits',
            key: 'id'
        },
        allowNull:true,
    },
    mediaLat: Sequelize.DOUBLE,
    mediaLon: Sequelize.DOUBLE,
    description: Sequelize.TEXT,
    dateTaken: Sequelize.DATE,
    title: Sequelize.STRING,
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
},{paranoid:true})