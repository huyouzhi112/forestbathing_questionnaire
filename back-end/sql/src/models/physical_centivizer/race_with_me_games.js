const Sequelize = require('sequelize');
const sequelize = require('../../../database/connection')
module.exports = sequelize.define('race_with_me_game', {
  // ip_address: {
  //   type: Sequelize.STRING(255),
  //   allowNull: false
  // }, // ip-address associations should be their own table
  start_time: {
    type: Sequelize.DATE,
    primaryKey: true
  },
  end_time: Sequelize.DATE,
  unit_id: {
    type: Sequelize.STRING(255),
    allowNull: true,
    primaryKey: true
  },
  user_id: {
    type: Sequelize.STRING(255),
    allowNull: true,
    primaryKey: true
  },
  video: Sequelize.STRING(255),
  pedals: Sequelize.INTEGER,
  time_pedaling: Sequelize.DATE,
  pedals_per_min: Sequelize.FLOAT,
  distance: Sequelize.FLOAT,
  
}, {
  sequelize,
  tableName: 'race_with_me_session',
  timestamps: false,
  indexes: [
    {
      name: "PRIMARY",
      unique: true,
      using: "BTREE",
      fields: [
        { name: "session_id" },
        { name: "user_id" },
      ]
    },
  ]
});
