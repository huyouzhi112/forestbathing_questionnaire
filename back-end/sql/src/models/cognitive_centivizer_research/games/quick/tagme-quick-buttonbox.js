"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../../database/connection')

module.exports = sequelize.define("tagme-quick-buttonbox", {
    cognitiveCentivizerId: {
        type: Sequelize.UUID,
        references: {
            model: 'tagme-quicks',
            key: 'id'
        },
        primaryKey: true
    },
    age: Sequelize.INTEGER,
    buttonBoxType: Sequelize.INTEGER,
    block: Sequelize.STRING,
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
})


