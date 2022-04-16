"use strict";

const Sequelize = require('sequelize');
const sequelize = require('../../../../../database/connection')

// This model represents the long-term care homes that use the braintagger ltc version
module.exports = sequelize.define('braintagger_ltc', {
    name: {
        type: Sequelize.STRING(255),
        primaryKey: true,
        comment: 'The name of the long-term care home'
    },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE
  });
