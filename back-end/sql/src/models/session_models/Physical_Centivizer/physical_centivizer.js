"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("physicalCentivizer",{
  /// May want to add birthdate, age etc...
    id: {
        type: Sequelize.UUID,
        defaultValue:Sequelize.UUIDV4,
        primaryKey: true,
      },
    guest_id:Sequelize.STRING,
    age:Sequelize.INTEGER,
    datetime:Sequelize.DATE,
    start_time:Sequelize.DATE,
    end_time:Sequelize.DATE,
    video_played_video_name:Sequelize.STRING,
    video_played_timestamp:Sequelize.DATE,
    ip_address:Sequelize.STRING,
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})