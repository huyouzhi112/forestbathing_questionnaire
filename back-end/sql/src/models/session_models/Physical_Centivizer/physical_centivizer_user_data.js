"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("physicalCentivizerUserData",{
    // residentId
    // userId
    guest_id:Sequelize.STRING,
    number_of_pedals:Sequelize.INTEGER,
    join_time:Sequelize.DATE,
    createdAt:Sequelize.DATE,
    updatedAt:Sequelize.DATE,
})
// users:[{residentId:id1, userId:id2,guest_id:id given by frontend, join_time:Date, numberOfPedal:player1_pedals.length},...],

/* PhysicalCentivizer.getUsersData
// Get Physical Centivizers for residentId, userId
PhysicalCentivizer.findAll({where:[user]})
const userdatascontainingPhyCenID = await UserData.findAll({where:{guest_id:req.params.residentID}})
userdatascontainingPhyCenID.forEach() */