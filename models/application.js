var mongoose = require('mongoose')
var validator = require('validator')

var applicationSchema = new mongoose.Schema({
  applicationName: {
    type: String,
    required: true
  },
  detail: String,
  activities: [String]
})

module.exports = mongoose.model('Application', applicationSchema)
