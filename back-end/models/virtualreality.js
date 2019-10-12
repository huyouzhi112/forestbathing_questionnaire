const mongoose = require('mongoose')
const validator = require('validator')

const virtualRealitySchema = new mongoose.Schema({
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
    input_modules:String
  },

  datetime:Date,
  time_stamps:[{
    start_time:Number,
    end_time:Number,
    operation:String
  }],
  video_order:String,
  video_pause:Boolean,
  video_watched:{
    start_time:Number,
    end_time:Number,
    video_name:String
  },
  ip_address:String

}/* ,{ autoIndex: false } */)

// experientialCentivizerSchema.index({ affiliation_id: 1,user_id:1}); // schema level

module.exports = mongoose.model('VirtualReality', virtualRealitySchema)
