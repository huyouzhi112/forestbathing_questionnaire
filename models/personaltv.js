var mongoose = require('mongoose')
var validator = require('validator')

var personalTVSchema = new mongoose.Schema({
  userID: {
    type: String,
    required: true
  },
  activities: [String],
  datetime: Date,
  data: [Mixed]
})

module.exports = mongoose.model('PersonalTV', personalTVSchema)
