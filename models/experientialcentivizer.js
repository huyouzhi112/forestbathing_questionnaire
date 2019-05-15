var mongoose = require('mongoose')
var validator = require('validator')

var experientialCentivizerSchema = new mongoose.Schema({
  userID: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
  activities: [String],
  datetime: Date,
  data: [Mixed]
})

module.exports = mongoose.model('ExperientialCentivizer', experientialCentivizerSchema)
