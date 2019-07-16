var mongoose = require('mongoose')

var researcherSchema = new mongoose.Schema({
  // username {String}  userID from Facebook and Gmail (?)
  username: {
    type: String,
    minlength: 4,
    maxlength: 30,
    required: true,
    unique: true
  },
  salt: {
    type: String,
    required: true,
  },
  saltedHash:{
    type: String,
    required: true,
  },
  first_name: {
    type: String,
    required: true
  },
  middle_name: String,
  last_name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    unique: true
  },
  description:String
})

module.exports = mongoose.model('Researcher', researcherSchema)
