"use strict";

const Sequelize = require('sequelize')
// Change to connection.js to make model active:
const sequelize = require('../../../../database/noConnection')
//const sequelize = require('../../../../database/connection')
module.exports= sequelize.define("experientialCentivizer",{
  /// May want to add birthdate, age etc...
  id: {
    type: Sequelize.UUID,
    defaultValue:Sequelize.UUIDV4,
    primaryKey: true,
  },
settings_todo_style:Sequelize.STRING,
speedEngine_gameMode:Sequelize.STRING,
speedEngine_minSpeed:Sequelize.DOUBLE,
speedEngine_acceleration:Sequelize.DOUBLE,
speedEngine_maxSpeed:Sequelize.DOUBLE,
speedEngine_speed:Sequelize.DOUBLE,
speedEngine_deceleration:Sequelize.DOUBLE,
speedEngine_acc_acceleration:Sequelize.DOUBLE,
speedEngine_dcc_deceleration:Sequelize.DOUBLE,
speedEngine_friction:Sequelize.DOUBLE,
speedEngine_rot_speed_control:Sequelize.DOUBLE,
speedEngine_rot_speed:Sequelize.DOUBLE,
speedEngine_rot_acc:Sequelize.DOUBLE,
speedEngine_rot_speed_threshold:Sequelize.DOUBLE,
speedEngine_rotationSpeed:Sequelize.DOUBLE,
speedEngine_speed_buffer_factor:Sequelize.DOUBLE,
datetime:Sequelize.DATE,
// NPCs_id
// time_stamp_id
// speed_report_id
input_aggregate_num_inputs:Sequelize.DOUBLE,
input_aggregate_max_time_without_input:Sequelize.DOUBLE,
input_aggregate_collisions:Sequelize.DOUBLE,
input_aggregate_collision_time:Sequelize.DOUBLE,
interactions_num_interactions:Sequelize.DOUBLE,
interactions_completed_interactions:Sequelize.DOUBLE,
off_road1:Sequelize.BOOLEAN,
off_road2:Sequelize.BOOLEAN,
off_road3:Sequelize.BOOLEAN,
off_road4:Sequelize.BOOLEAN,
off_road5:Sequelize.BOOLEAN,
off_road6:Sequelize.BOOLEAN,
todo_info_total_num_todo_items:Sequelize.DOUBLE,
todo_info_num_todo_completed:Sequelize.DOUBLE,
createdAt:Sequelize.DATE,
updatedAt:Sequelize.DATE,
})