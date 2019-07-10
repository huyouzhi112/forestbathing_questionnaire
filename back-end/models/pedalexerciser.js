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
  speeds:[{
    timestamp:String,
    typeOfInteraction:String,
    interaction:String
  }],
  eventList:[{
    timestamp:String,
    typeOfInteraction:String,
    interaction:String
  }],
  pedalsPerInterval:[{
    timestamp:String,
    typeOfInteraction:String,
    interaction:String
  }],
  rejectedVideos:[{
    timestamp:String,
    typeOfInteraction:String,
    interaction:String
  }]
}/* ,{ autoIndex: false } */)
pedalExerciserSchema.index({ affiliation_id: 1,user_id:1}); // schema level
module.exports = mongoose.model('PedalExerciser', pedalExerciserSchema)
