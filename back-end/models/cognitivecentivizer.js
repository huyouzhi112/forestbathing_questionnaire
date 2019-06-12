var mongoose = require('mongoose')
var validator = require('validator')

var cognitiveCentivizerSchema = new mongoose.Schema({
  user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
  activity: String,
  datetime: Date,
  data: Object
})

module.exports = mongoose.model('CognitiveCentivizer', cognitiveCentivizerSchema)
