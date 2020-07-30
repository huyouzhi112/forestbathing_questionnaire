"use strict";
/*Game
Game ID (PK)
User ID (FK) ? 
Session ID (FK)
Video ID (FK)
Start Time 
Finish Time (how long it took you to get there)
Video Stop Time (this is dependant on rate of which video plays)
Aggregate data
*/

const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("gameSession",{
    id: {
        type: Sequelize.UUID,
        defaultValue:Sequelize.UUIDV4,
        primaryKey: true,
    },

    isReplay: Sequelize.BOOLEAN,    //sharing the same lobby session with other game sessions

    isExternal: Sequelize.BOOLEAN,
    
    // session_id: {
    //     type: Sequelize.UUID,
    //     primaryKey: true,
    // },
    
    // video_id: {
    //     type: Sequelize.UUID,
    // },

    start_time: Sequelize.DATE,
    finish_time: Sequelize.DATE,
    video_stop_time_in_seconds: Sequelize.INTEGER,
    pedals_per_second: Sequelize.DOUBLE,
    total_num_pedals: Sequelize.INTEGER,
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})