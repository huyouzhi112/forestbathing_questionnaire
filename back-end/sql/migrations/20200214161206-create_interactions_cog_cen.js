'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable("interactions", {
      id: {
        type: Sequelize.INTEGER(11),
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
      },
      // game_id: {
      //   type: Sequelize.INTEGER,
      //   reference: {
      //     model: 'Cognitive Centivizer',
      //     key: 'id'
      //   },
      //   allowNull: false
      // },
      // trigger_id:{
      //     type:Sequelize.INTEGER,
      //     reference:{
      //         model:'Cognitive Centivizer',
      //         key:'id'
      //     }
      // },
      // friday
      correctHit: Sequelize.INTEGER,
      correctRejection: Sequelize.INTEGER,
      falseAlarm: Sequelize.INTEGER,
      miss: Sequelize.INTEGER,
      // fmri
      trigger_time: Sequelize.INTEGER,
      timeUp: Sequelize.INTEGER,
      timeSinceFirstTriggerOfRun: Sequelize.INTEGER,
      timeSinceInitialTrigger: Sequelize.INTEGER,
      timeSinceTrigger: Sequelize.INTEGER,
      timeSinceRunStart: Sequelize.INTEGER,
      targetHole: Sequelize.INTEGER,
      // regular
      responseTime: Sequelize.INTEGER,
      hitType: Sequelize.STRING,
      holeRow: Sequelize.INTEGER,
      holeColumn: Sequelize.INTEGER,
      currentScore: Sequelize.INTEGER,
      rule: Sequelize.INTEGER,
      ruleSwitch: Sequelize.INTEGER,
      holeProb: Sequelize.STRING,
      waitTime: Sequelize.INTEGER,
      //psy 100
      targetColumn: Sequelize.INTEGER,
      targetRow: Sequelize.INTEGER,

    })
  },

  down: (queryInterface, Sequelize) => {
    return queryInterface.dropTable('interactions')
  }
};
