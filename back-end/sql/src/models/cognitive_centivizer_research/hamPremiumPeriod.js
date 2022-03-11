/**
 * This file stores the premium period
 */
"use strict";


const { Sequelize, Model } = require("sequelize");
const sequelize = require("../../../database/connection"); 

class hamPremiumPeriods extends Model {};

module.exports = hamPremiumPeriods.init(
  {
    id: {
      type: Sequelize.UUID,
      defaultValue: Sequelize.UUIDV4,
      primaryKey: true
    },
    email: {
      type: Sequelize.STRING,
      unique: true, 
      allowNull: false
    },
    numSubscriptions: {
      type: Sequelize.INTEGER,
      defaultValue: 0
    },
    premiumEndDate: {
      type: Sequelize.DATE,
      allowNUll: true
    }
  },
  { sequelize, modelName: "hamPremiumPeriods"}
); 
