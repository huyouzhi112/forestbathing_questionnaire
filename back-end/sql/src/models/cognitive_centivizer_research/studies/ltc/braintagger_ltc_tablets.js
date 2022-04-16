"use strict";

const Sequelize = require('sequelize');
const sequelize = require('../../../../../database/connection')

// This model represents the tablets used by a long-term care homes that use the braintagger ltc version
// has foreign key
module.exports = sequelize.define('braintagger_ltc_tablet', {
    tabletId: {
        type: Sequelize.STRING(255),
        primaryKey: true,
        comment: 'The id of the tablet'
    },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE
  });
