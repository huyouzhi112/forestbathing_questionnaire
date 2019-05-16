var mongoose = require('mongoose')
var validator = require('validator')

var residentSchema = new mongoose.Schema({
  username: {
      type: String,
      required: true,
      unique: true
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
  birthDate: Date,
  age: Number,
  staffID: String,
  affiliationID: [String],
  groupIDs: [String],
  description: String
})

module.exports = mongoose.model('Resident', residentSchema)
