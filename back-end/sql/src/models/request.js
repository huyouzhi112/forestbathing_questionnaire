"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../database/connection')
module.exports= sequelize.define("request",{
    // id: 
    userId: {
          type:  Sequelize.UUID,
          references: {
            model: 'residents',
            key: 'id'
        }
    },
    user_type: Sequelize.STRING, // resident/user 
    sender_type: Sequelize.STRING, // admin/caregiver
    receiver_type: Sequelize.STRING, //admin/caregiver
    status: Sequelize.STRING, //fulfilled/pending/rejected
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})