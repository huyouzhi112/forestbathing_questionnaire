var mongoose = require('mongoose')
var validator = require('validator')

var pedalExerciserSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  activity: String,
  datetime: Date,
  speeds:[{type:Object, required:true}],
  eventList:[{type:Object, required:true}]
})

module.exports = mongoose.model('PedalExerciser', pedalExerciserSchema)
