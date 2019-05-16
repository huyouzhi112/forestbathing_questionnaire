var mongoose = require('mongoose')
var validator = require('validator')

var sessionSchema = new mongoose.Schema({
  residentID: {
      type: String,
      required: true
  },
  age: Number,
  dateTime: Date,
  applicationID: String,
  data: Array
})

module.exports = mongoose.model('Session', sessionSchema)
