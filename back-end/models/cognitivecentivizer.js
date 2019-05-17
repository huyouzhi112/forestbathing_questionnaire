var mongoose = require('mongoose')
var validator = require('validator')

var cognitiveCentivizerSchema = new mongoose.Schema({
  user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
  activities: String,
  datetime: Date,
  data: {}
})

module.exports = mongoose.model('CognitiveCentivizer', cognitiveCentivizerSchema)
