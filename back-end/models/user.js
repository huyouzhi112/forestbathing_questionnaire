var mongoose = require('mongoose')
var validator = require('validator')

var userSchema = new mongoose.Schema({
  username: {
      type: String,
      required: true,
      unique: true
  },
  salt: String,
  saltedHash: String,
  userType: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'userType'
    }]
})

module.exports = mongoose.model('User', userSchema)
