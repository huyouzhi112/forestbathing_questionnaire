var mongoose = require('mongoose')
var validator = require('validator')

var groupSchema = new mongoose.Schema({
  groupName: {
      type: String,
      required: true,
      unique: true
  },
  description: String,
  staffIDs: [String],
  residentIDs: [String],
  affiliationID: [String]
})

module.exports = mongoose.model('Group', groupSchema)
