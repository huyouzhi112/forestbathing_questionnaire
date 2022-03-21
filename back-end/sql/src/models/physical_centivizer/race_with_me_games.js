const Sequelize = require('sequelize');
const sequelize = require('../../../database/connection')
module.exports = sequelize.define('race_with_me_game', {
  start_time: {
    type: Sequelize.DATE,
    primaryKey: true
  },
  end_time: Sequelize.DATE,
  // also has attributes that are primary & foreign keys, but can be NULL
  // unit_id
  // user_id

  video_name: Sequelize.STRING,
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
});
