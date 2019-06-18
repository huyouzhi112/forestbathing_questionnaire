var mongoose = require('mongoose')
var validator = require('validator')

var experientialCentivizerSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
    },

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
    friction:Number
  },
  off_road:Boolean,
  dateTime:Date,
  time_stamps:[{
    start_time:Number,
    end_time:Number,
    start_coor:{
      x:Number,
      y:Number,
      z:Number
    },
    end_coor:{
      x:Number,
      y:Number,
      z:Number
    },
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
  off_road:{
    1:Boolean,
    2:Boolean,
    3:Boolean,
    4:Boolean
  },
  todo_info:{
    total_num_todo_items:Number,
    num_todo_completed:Number
  }

})

module.exports = mongoose.model('ExperientialCentivizer', experientialCentivizerSchema)
