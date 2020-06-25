"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("photo_tag_relation",{
    tagId: {
        type: Sequelize.UUID,
        references: {
            model: 'tags',
            key: 'id'
        },
        onDelete:"CASCADE"
    },
    photoId : {
        type: Sequelize.UUID,
        references: {
            model: 'photos',
            key: 'id'
        },
        onDelete:"CASCADE"

    },
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
},{paranoid:true})