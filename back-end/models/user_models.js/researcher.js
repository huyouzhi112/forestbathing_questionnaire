var mongoose = require('mongoose')

var researcherSchema = new mongoose.Schema({
  // username {String}  userID from Facebook and Gmail (?)
  username: {
    type: String,
    required: true,
    unique: true
  },
  first_name: {
    type: String,
    required: true
  },
  last_name: {
    type: String,
    required: true
  },
  salt: {
    type: String,
    required: true,
  },
  saltedHash:{
    type: String,
    required: true,
  },
  email: {
    type: String,
    unique: true
  },
  description:String

})

module.exports = mongoose.model('Researcher', researcherSchema)
