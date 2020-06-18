"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')

module.exports= sequelize.define("tagme-quick",{
  participantId: {
    type: Sequelize.UUID,
    references: {
        model: 'cognitiveParticipants',
        key: 'id'
    },
    primaryKey:true
},

studyId: {
    type: Sequelize.UUID,
    references: {
        model: 'cognitivestudies',
        key: 'id'
    },
    primaryKey: true
},
sessionNumber: {
    type:Sequelize.INTEGER,
    primaryKey:true,
},
blockNumber:{
    type:Sequelize.INTEGER,
    primaryKey:true,
},
orderNumber:{
    type:Sequelize.INTEGER,
    primaryKey:true,
},
// aggregate data
participantNumber:{
    type:Sequelize.INTEGER
},
start_time: Sequelize.DATE,
end_time: Sequelize.DATE,
// Trial specific

trialNumber:{
    type:Sequelize.INTEGER,
    primaryKey:true
},
elapsedTime:Sequelize.DOUBLE,
timestamp:Sequelize.DATE,
responseTime:Sequelize.DOUBLE,
holeRow:Sequelize.INTEGER,
holeColumn: Sequelize.INTEGER,
targetRow:Sequelize.INTEGER,
targetColumn:Sequelize.INTEGER,
hitType:Sequelize.STRING,
currentScore:Sequelize.INTEGER,

// game specific
game_setting_speed:Sequelize.DOUBLE,
game_setting_probability:Sequelize.DOUBLE,


createdAt:Sequelize.DATE,
updatedAt:Sequelize.DATE,
})


