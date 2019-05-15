var mongoose = require('mongoose')
var validator = require('validator')

var cognitiveCentivizerSchema = new mongoose.Schema({
  userID: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
  activities: [String],
  datetime: Date,
  data: [Mixed]
})

module.exports = mongoose.model('CognitiveCentivizer', cognitiveCentivizerSchema)
