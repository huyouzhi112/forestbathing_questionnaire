const Sequelize = require('sequelize');
const sequelize = require('../../../database/connection')

// Old table, replaced with race_with_me_data
module.exports = sequelize.define('race_with_me_events', {
  session_id: {
    type: Sequelize.UUID,
    allowNull: false,
    primaryKey: true,
    references: {
      model: 'race_with_me_session',
      key: 'session_id'
    }
  },
  event_id: {
    type: Sequelize.UUID,
    defaultValue:Sequelize.UUIDV4,
    allowNull: false,
    primaryKey: true
  },
  interaction: {
    type: Sequelize.STRING(255),
    allowNull: true
  },
  timestamp: {
    type: Sequelize.DATE,
    allowNull: true
  },
  typeOfInteraction: {
    type: Sequelize.STRING(255),
    allowNull: true
  },
  elapsedTime: {
    type: Sequelize.DOUBLE,
    allowNull: true
  }
}, {
  sequelize,
  tableName: 'race_with_me_events',
  timestamps: false,
  indexes: [
    {
      name: "PRIMARY",
      unique: true,
      using: "BTREE",
      fields: [
        { name: "session_id" },
      ]
    },
  ]
});
