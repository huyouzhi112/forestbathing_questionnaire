var mongoose = require('mongoose')
var validator = require('validator')

var pedalExerciserSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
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
  }]
})

module.exports = mongoose.model('PedalExerciser', pedalExerciserSchema)
