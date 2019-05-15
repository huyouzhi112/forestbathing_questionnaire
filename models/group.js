var mongoose = require('mongoose')
var validator = require('validator')

var groupSchema = new mongoose.Schema({
  groupName: {
      type: String,
      required: true,
      unique: true
  },
  userIDs: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
  affiliationIDs: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Affiliation'
    }]
})

module.exports = mongoose.model('Group', groupSchema)
