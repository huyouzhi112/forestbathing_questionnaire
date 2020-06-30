"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')

module.exports= sequelize.define("tagme-same",{
    participantId: {
        type: Sequelize.UUID,
        references: {
            model: 'cognitiveParticipants',
            key: 'id'
        },
        // primaryKey:true
    },
    
    studyId: {
        type: Sequelize.UUID,
        references: {
            model: 'cognitiveStudies',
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

// game settings
game_setting_num_holes:Sequelize.INTEGER,
game_setting_duration:Sequelize.DOUBLE,
game_setting_scoring:Sequelize.STRING,
game_setting_mole_duration_in_seconds:Sequelize.DOUBLE,
game_setting_mole_interval_in_Seconds:Sequelize.DOUBLE,
game_setting_correct_gain:Sequelize.STRING,
game_setting_incorrect_loss:Sequelize.STRING,
// game specific settings
game_setting_speed:Sequelize.DOUBLE,
game_setting_probability:Sequelize.DOUBLE,
game_setting_n_back:Sequelize.INTEGER,
game_setting_number_matches:Sequelize.INTEGER,

createdAt:Sequelize.DATE,
updatedAt:Sequelize.DATE,
})


