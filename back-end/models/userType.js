var mongoose = require('mongoose')
var validator = require('validator')

var userTypeSchema = new mongoose.Schema({
  user_type: String
})

module.exports = mongoose.model('UserType', userTypeSchema)
