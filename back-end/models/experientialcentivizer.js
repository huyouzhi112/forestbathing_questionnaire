const mongoose = require('mongoose')
const validator = require('validator')

const experientialCentivizerSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  affiliation_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Affiliation'
  },
  group_ids: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group'
  }],
  settings:{
    todo_style:String
  },
  speedEngine:{
    gameMode:String,
    minSpeed:Number,
    acceleration:Number,
    maxSpeed:Number,
    speed:Number,
    deceleration:Number,
    acc_acceleration:Number,
    dcc_deceleration:Number,
    friction:Number,
    // rotation_info:{
      rot_speed_control: Number,
      rot_speed: Number,
      rot_acc: Number,
      rot_speed_threshold: Number,
      rotationSpeed: Number,
      onIntersection_times: Number,
      speed_buffer_factor:Number     
    // }
  },
  datetime:Date,
  start_time:Date,
  end_time:Date,
  time_stamps:[{
    start_time:Number,
    end_time:Number,
    // start_coor:{
      start_coor_x:Number,
      start_coor_y:Number,
      start_coor_z:Number,
    // },
    // end_coor:{
      end_coor_x:Number,
      end_coor_y:Number,
      end_coor_z:Number,
    // },
    operation:String
  }],
  NPCs:[
    {
      start_time:Number,
      NPC:String,
      x:Number,
      y:Number,
      complete:Boolean
    }
  ],
  speed_report:[
    {
      start_time:Number,
      end_time:Number,
      speed:Number,
      instant_end_acceleration:Number
    }
  ],
  collisions:Array,
  input_aggregate:{
    num_inputs:Number,
    max_time_without_input:Number,
    collisions:Number,
    collision_time:Number
  },
  interactions:{
    num_interactions:Number,
    completed_interactions:Number
  },
  activity: String,

  off_road:{
    1:Boolean,
    2:Boolean,
    3:Boolean,
    4:Boolean,
    5:Boolean,
    6:Boolean
  },
  // todo_info:{
    total_num_todo_items:Number,
    num_todo_completed:Number,
  // },
  ip_address:String

}/* ,{ autoIndex: false } */)

experientialCentivizerSchema.index({ affiliation_id: 1,user_id:1}); // schema level

module.exports = mongoose.model('ExperientialCentivizer', experientialCentivizerSchema)
