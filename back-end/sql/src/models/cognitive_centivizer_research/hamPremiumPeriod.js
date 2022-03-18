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
    // Montly subscription counter (fields before the user register their account).
    numMonthlySubscriptions: {
      type: Sequelize.INTEGER,
      defaultValue: 0
    },
    // Used for filter the game data up to this date.
    premiumEndDate: {
      type: Sequelize.DATE,
      allowNull: true
    }
  },
  { sequelize, modelName: "hamPremiumPeriods"}
); 
