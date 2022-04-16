"use strict";

const Sequelize = require('sequelize')
// Change to connection.js to make model active:
const sequelize = require('../../../../database/noConnection')
//const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("virtualRealityCentivizer",{
  /// May want to add birthdate, age etc...
    id: {
        type: Sequelize.UUID,
        defaultValue:Sequelize.UUIDV4,
        primaryKey: true,
      },
    guest_id:Sequelize.STRING,
    age:Sequelize.INTEGER,
    settings_input_modules:Sequelize.STRING,
    video_order:Sequelize.STRING,
    video_pause:Sequelize.BOOLEAN,
    video_watched:Sequelize.STRING,
    datetime:Sequelize.DATE,
    start_time:Sequelize.DATE,
    end_time:Sequelize.DATE,
    ip_address:Sequelize.STRING,
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})