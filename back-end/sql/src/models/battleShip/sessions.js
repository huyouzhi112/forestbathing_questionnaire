"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')

module.exports = sequelize.define("battleShipSessions", {
    userId: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true
    },
    age: {
        type: Sequelize.INTEGER
    },
    sessionId: {
        type: Sequelize.STRING,
        allowNull: false
    },
    unitId: {
        type: Sequelize.STRING,
        allowNull: false
    },
    unitType: {
        type: Sequelize.STRING,
        allowNull: false
    },
    averageEnergyBurned: {
        type: Sequelize.INTEGER
    },
    averageHeartRate: {
        type: Sequelize.INTEGER
    },
    averageRestingHeartRate: {
        type: Sequelize.INTEGER
    },
    averageBodyTemperature: {
        type: Sequelize.INTEGER
    },
    averageRespiratoryRate: {
        type: Sequelize.INTEGER
    },
    timestamp: {
        type: Sequelize.DATE,
        primaryKey: true
    },
    score: {
        type: Sequelize.INTEGER
    },
    level: {
        type: Sequelize.STRING
    },
    duration: {
        type: Sequelize.INTEGER
    },
    gender: {
        type: Sequelize.STRING
    },
    groupId: {
        type: Sequelize.STRING
    },
    division: {
        type: Sequelize.STRING
    },
})