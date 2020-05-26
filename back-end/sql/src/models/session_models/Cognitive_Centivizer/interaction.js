"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')

module.exports = sequelize.define("interaction", {
    // id: {
    //     type: Sequelize.UUID,
    //     defaultValue:Sequelize.UUIDV4,
    //     primaryKey: true,
    //   },
    // game_id:{
    //     type:Sequelize.INTEGER,
    //     reference: {
    //         model: 'cognitive_centivizers',
    //         key: 'id'
    //       },
    //     allowNull:false
    // },
    // trigger_id:{
    //     type:Sequelize.INTEGER,
    //     reference:{
    //         model:'Cognitive Centivizer',
    //         key:'id'
    //     }
    // },
    // friday
    correctHit:Sequelize.INTEGER,
    correctRejection:Sequelize.INTEGER,
    falseAlarm:Sequelize.INTEGER,
    miss:Sequelize.INTEGER,
    // fmri
    trigger_time:Sequelize.INTEGER,
    timeUp:Sequelize.DATE,
    timeSinceFirstTriggerOfRun:Sequelize.INTEGER,
    timeSinceInitialTrigger:Sequelize.INTEGER,
    timeSinceTrigger:Sequelize.INTEGER,
    timeSinceRunStart:Sequelize.INTEGER,
    targetHole:Sequelize.INTEGER,
    // regular
    responseTime:Sequelize.INTEGER,
    hitType:Sequelize.STRING,
    holeRow:Sequelize.INTEGER,
    holeColumn:Sequelize.INTEGER,
    currentScore:Sequelize.INTEGER,
    rule: Sequelize.INTEGER, 
    ruleSwitch:Sequelize.INTEGER,
    holeProb: Sequelize.STRING,
    waitTime: Sequelize.INTEGER,
    //psy 100
    targetColumn:Sequelize.INTEGER,
    targetRow:Sequelize.INTEGER, 
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})