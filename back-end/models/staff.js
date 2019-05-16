var mongoose = require('mongoose')
var validator = require('validator')

var staffSchema = new mongoose.Schema({
  username: {
      type: String,
      required: true,
      unique: true
  },
  salt: {
      type: String,
      required: true,
  },
  saltedHash: {
      type: String,
      required: true
  },
  firstName: {
      type: String,
      required: true,
  },
  middleName: String, //optional
  lastName: {
      type: String,
      required: true,
  },
  gender: String,
  email: String,
  position: String,
  affiliationID: [String],
  groupIDs: [String] //optional
})

module.exports = mongoose.model('Staff', staffSchema)
