"use strict";

const Sequelize = require('sequelize');
const sequelize = require('../../../database/connection');

module.exports = sequelize.define("braintaggerResearcherUser", {
    userId: {
        type: Sequelize.UUID,
        references: {
            model: "users",
            key: 'id'
        },
        primaryKey: true
    },
    jobTitle: {
        type: Sequelize.STRING
    },
    organization: {
        type: Sequelize.STRING
    },
}, {timestamps: false});
