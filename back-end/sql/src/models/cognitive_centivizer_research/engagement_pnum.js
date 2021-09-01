"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')

module.exports= sequelize.define("engagement_pnum",{
  studentNumber: {
    type: Sequelize.INTEGER,
    primaryKey: true,
  },
  participantNumber: {
    type: Sequelize.INTEGER,
    isStudentNumber: function (val) {
      if (val > 100000000 || val < 9999999999) { 
        return Number.isInteger(val);
      } else { 
        return false;
      }
    },
    unique: true,
    allowNull: false
  },
  createdAt:Sequelize.DATE,
  updatedAt:Sequelize.DATE,
})


