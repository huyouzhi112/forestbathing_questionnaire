var mongoose = require('mongoose')
var validator = require('validator')

var travelVideoSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
    },
  activities: String,
  datetime: Date,
  data: {}
})

module.exports = mongoose.model('TravelVideo', travelVideoSchema)
