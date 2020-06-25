"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')
module.exports= sequelize.define("video_tag_relation",{
    tagId: {
        type: Sequelize.UUID,
        references: {
            model: 'tags',
            key: 'id'
        },
        onDelete:"CASCADE"
    },
    videoId : {
        type: Sequelize.UUID,
        references: {
            model: 'videos',
            key: 'id'
        },
        onDelete:"CASCADE"
    },
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
},{paranoid:true})