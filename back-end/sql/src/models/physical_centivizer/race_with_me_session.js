const Sequelize = require('sequelize');
const sequelize = require('../../../database/connection')

// Old table, replaced with race_with_me_games
module.exports = sequelize.define('race_with_me_session', {
  session_id: {
    type: Sequelize.UUID,
    defaultValue:Sequelize.UUIDV4,
    allowNull: false,
    primaryKey: true
  },
  ip_address: {
    type: Sequelize.STRING(255),
    allowNull: true
  },
  video: {
    type: Sequelize.STRING(255),
    allowNull: true
  },
  user_id: {
    type: Sequelize.STRING(255),
    allowNull: false,
    primaryKey: true
  },
  unit_id :{
    type: Sequelize.STRING(255),
  },
  start_time: {
    type: Sequelize.DATE,
    allowNull: true
  },
  end_time: {
    type: Sequelize.DATE,
    allowNull: true
  }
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
