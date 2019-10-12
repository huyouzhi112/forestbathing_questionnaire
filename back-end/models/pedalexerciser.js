var mongoose = require('mongoose')
var validator = require('validator')

var pedalExerciserSchema = new mongoose.Schema({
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
  activity: String,
  datetime: Date,
  start_time:Date,
  end_time:Date, 
  eventList:[{
    timestamp:String,
    typeOfInteraction:String,
    interaction:String,
    elapsedTime:Number
  }],
  ip_address:String
}/* ,{ autoIndex: false } */)
pedalExerciserSchema.index({ affiliation_id: 1,user_id:1}); // schema level
module.exports = mongoose.model('PedalExerciser', pedalExerciserSchema)
