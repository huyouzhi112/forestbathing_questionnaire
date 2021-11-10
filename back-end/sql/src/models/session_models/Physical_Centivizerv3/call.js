"use strict";

const Sequelize = require('sequelize')
// Change to connection.js to make model active:
const sequelize = require('../../../../database/noConnection')
//const sequelize = require('../../../../database/connection')
// const uuid = require('uuid/v4');
module.exports= sequelize.define("call",{
  receiverID: {
    type: Sequelize.UUID,
    defaultValue:Sequelize.UUIDV4,
    allowNull: false,
  },
  callerID: {
    type: Sequelize.UUID,
    defaultValue:Sequelize.UUIDV4,
    allowNull: false,
  },
  receiver_type:{
    type: Sequelize.STRING,
    allowNull:false,
    defaultValue: 'Resident',
  },
  sender_type: {
    type: Sequelize.STRING,
    allowNull:false,
    defaultValue: 'Resident',
  },
  sent_call_request: {
    //not sure about this one
    type: Sequelize.UUID,
  },
  time: Sequelize.INTEGER,
  call_start: Sequelize.DATE,
  call_end: Sequelize.DATE,
  start_time: Sequelize.DATE,
  time_accepted_call: Sequelize.INTEGER,
  status: { type: Sequelize.STRING,
    // check to ensure it is one of [RECEIVED, REJECTED, REVOKED, CALLED] ?
  },

 createdAt:Sequelize.DATE,
 updatedAt:Sequelize.DATE,

})


