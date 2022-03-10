"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')

module.exports = sequelize.define("battleShipEvents", {
    userId: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true
    },
    sessionId: {
        type: Sequelize.STRING,
        allowNull: false,
        primaryKey: true
    },
    sessionType: {
        type: Sequelize.STRING
    },
    activeEnergyBurned: {
        type: Sequelize.INTEGER
    },
    heartRate: {
        type: Sequelize.INTEGER
    },
    restingHeartRate: {
        type: Sequelize.INTEGER
    },
    bodyTemperature: {
        type: Sequelize.INTEGER
    },
    respiratoryRate: {
        type: Sequelize.INTEGER
    },
    timestamp: {
        type: Sequelize.DATE,
        primaryKey: true
    }
})