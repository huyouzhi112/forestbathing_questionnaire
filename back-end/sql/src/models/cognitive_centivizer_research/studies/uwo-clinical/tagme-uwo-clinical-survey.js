"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../../database/connection')

module.exports = sequelize.define('tagme_uwo-clinical-survey', {
    cognitiveCentivizerId: {
      type: Sequelize.UUID,
      references: {
        model: 'tagme_uwo-clinicals',
        key: 'id'
      },
      allowNull:false,
      primaryKey: true
    },
    studyId: {
      type: Sequelize.UUID,
      references: {
          model: 'cognitiveStudies',
          key: 'id'
      },
      allowNull:false,
      primaryKey: true
    },
    ratings: {
      type: Sequelize.INTEGER
    },
    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,
  });

