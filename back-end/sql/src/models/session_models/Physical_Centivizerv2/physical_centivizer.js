"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("physicalCentivizer",{
  /// May want to add birthdate, age etc...
    id: {
        type: Sequelize.UUID,
        defaultValue:Sequelize.UUIDV4,
        primaryKey: true,
      },
    datetime:Sequelize.DATE,
    start_time:Sequelize.DATE,
    end_time:Sequelize.DATE,
    video_played_video_name:Sequelize.STRING,
    video_played_timestamp:Sequelize.DATE,

    number_of_players:Sequelize.INTEGER(),


    ip_address:Sequelize.STRING,
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})

/* 
{
  /// May want to add birthdate, age etc...
    id: {
        type: Sequelize.UUID,
        defaultValue:Sequelize.UUIDV4,
        primaryKey: true,
      },
    // guest_id:Sequelize.STRING,
    // age:Sequelize.INTEGER,
    datetime:Sequelize.DATE,
    start_time:Sequelize.DATE,
    end_time:Sequelize.DATE,
    video_played_video_name:Sequelize.STRING,
    video_played_timestamp:Sequelize.DATE,
    ip_address:Sequelize.STRING,
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
    numberofUsers:users.length,

    users:[{id:id1, join_time:Date, numberOfPedal:player1_pedals.length},...],
    videoChoices:[{type:reject,name:vid1, datetime},...{type:pick,name:vid2, datetime} ],
    playerPedalList:[player1_pedals,player2_pedals...],  
    externalEvents:[{playerId:player1, key, value, datetime,elaspedTime}]// stopping and pausing the game, maybe joining and leaving
}
physicalCentivizer.getPlayerPedals()
PhysicalCentivizer.belongstomany(Residents)
Residents.belongstomany(PhysicalCentivizer)
PhysicalCentivizer.hasMany(PlayerEvents)
PlayerEvents.belongsTo(PhysicalCentivizer)
PhysicalCentivizer.hasMany(PhysicalCentivizerUsers)
PhysicalCentivizerUsers.belongsTo(PhysicalCentivizer)
PhysicalCentivizer.hasMany(VideoChoices)
VideoChoices.belongsTo(PhysicalCentivizer)
PhysicalCentivizer.hasMany(externalEvent)
externalEvent.belongsTo(PhysicalCentivizer) */