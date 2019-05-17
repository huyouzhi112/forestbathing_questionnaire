var mongoose = require('mongoose')
var validator = require('validator')

var applicationSchema = new mongoose.Schema({
  application_name: {
    type: String,
    required: true
  },
  detail: String,
  // What users can do on this application, e.g. shopping for driving simulator
  activities: [String]
})

module.exports = mongoose.model('Application', applicationSchema)
