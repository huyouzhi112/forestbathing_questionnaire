const Sequelize = require('sequelize');
const sequelize = require('../../../database/connection')
module.exports = sequelize.define('race_with_me_data', {
  unit_id: {
    type: Sequelize.UUID,
    defaultValue:Sequelize.UUIDV4,
    allowNull: false,
    primaryKey: true
  },
  user_id: {
    type: Sequelize.UUID,
    defaultValue:Sequelize.UUIDV4
  },
  timestamp: {
    type: Sequelize.DATE,
    allowNull: false,
    primaryKey: true
  },
  unit_timestamp: {
    type: Sequelize.STRING(255),
    allowNull: true
  },
  ip_address: {
    type: Sequelize.STRING(255),
    allowNull: true
  },
  session_starts: {
    type: Sequelize.INTEGER,
    defaultValue: 0
  },
  session_ends: {
    type: Sequelize.INTEGER,
    defaultValue: 0
  },
  video_starts: {
    type: Sequelize.INTEGER,
    defaultValue: 0
  },
  video_ends: {
    type: Sequelize.INTEGER,
    defaultValue: 0
  },
  video_finishes: {
    type: Sequelize.INTEGER,
    defaultValue: 0
  },
  video_title: {
    type: Sequelize.STRING(64),
    allowNull: true
  },
  pedals: {
    type: Sequelize.INTEGER,
    defaultValue: 0
  },
  vidcon_starts: {
    type: Sequelize.INTEGER,
    defaultValue: 0
  },
  vidcon_ends: {
    type: Sequelize.INTEGER,
    defaultValue: 0
  },
  button_presses: {
    type: Sequelize.INTEGER,
    defaultValue: 0
  },
  button_locations: {
    type: Sequelize.STRING(32),
    allowNull: true
  },
  extra_players_joined: {
    type: Sequelize.INTEGER,
    defaultValue: 0
  },
  extra_players_left: {
    type: Sequelize.INTEGER,
    defaultValue: 0
  },
  extra_players_unit_ids: {
    type: Sequelize.STRING(36),
    allowNull: true
  },
  videos_options: {
    type: Sequelize.STRING(192),
    allowNull: true
  },
  
}, {
  sequelize,
  tableName: 'race_with_me_data',
  timestamps: false,
});
