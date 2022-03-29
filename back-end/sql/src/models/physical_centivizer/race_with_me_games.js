const Sequelize = require('sequelize');
const sequelize = require('../../../database/connection')
module.exports = sequelize.define('race_with_me_game', {
  ip_address: Sequelize.STRING,
  start_time: {
    type: Sequelize.DATE,
    primaryKey: true,
    // unique: 'pKey'
  },
  end_time: Sequelize.DATE,
 
  unit_id: {
    type: Sequelize.UUID,
    allowNull: false,
    primaryKey: true,
    //unique: 'pKey'
  },
  user_id: {
    type: Sequelize.UUID,
    allowNull: true
  },
  

  video_title: Sequelize.STRING,
  pedals: Sequelize.INTEGER,
  time_pedaling: {
    type: Sequelize.INTEGER, 
    comment: 'in milliseconds'
  },
  total_time: {
    type: Sequelize.INTEGER, 
    comment: 'in milliseconds'
  },
  pedals_per_min: {
    type: Sequelize.FLOAT, 
    comment: 'pedals per time pedaling'
  },
  distance: {
    type: Sequelize.FLOAT, 
    comment: 'in km'
  },
  started_but_not_ended: {
    type: Sequelize.BOOLEAN, 
    allowNull: false,
    comment: 'True if this video was not played to completion'
  },
});
