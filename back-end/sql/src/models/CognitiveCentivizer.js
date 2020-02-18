const Sequelize = require('sequelize')
const sequelize = require('../../database/connection')
module.exports= sequelize.define("cognitive_centivizer",{
    id:{
        type:Sequelize.INTEGER,
        primaryKey:true, 
        autoIncrement:true
    },
    age:Sequelize.INTEGER,
    gameID:Sequelize.STRING,
    datetime:Sequelize.DATE,
    finalScore:Sequelize.INTEGER,
    sessionNumber:Sequelize.INTEGER,
    participantName:Sequelize.STRING,
    start_time:Sequelize.DATE,
    end_time:Sequelize.DATE,
    firstTrigger:Sequelize.DATE,
    firstTriggerOfRun:Sequelize.DATE,
    firstMole:Sequelize.DATE,
    interactions_id:{
        type:Sequelize.INTEGER,
        references: {
            model: 'interactions',
            key: 'id'
          }
    },
    // triggers_id:{
    //     type:Sequelize.INTEGER,
    //     references:{
    //         model:'Interaction',
    //         key:'id'
    //     }
    // },
    gameVersion:Sequelize.STRING,
    task:Sequelize.STRING,
    runNumber:Sequelize.INTEGER,
    ip_address:Sequelize.STRING,
    // user_id:{
    //     type:Sequelize.INTEGER,
    //     references:{
    //         model:'User',
    //         key:'id'
    //     }
    // }
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})