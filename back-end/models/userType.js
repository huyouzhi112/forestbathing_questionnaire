var mongoose = require('mongoose')
var validator = require('validator')

var userTypeSchema = new mongoose.Schema({
  userTypeID: String,
  name: String
})

module.exports = mongoose.model('UserType', userTypeSchema)
