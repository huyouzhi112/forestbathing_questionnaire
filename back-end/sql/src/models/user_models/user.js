var mongoose = require('mongoose')

var userSchema = new mongoose.Schema({
  // username {String}  userID from Facebook and Gmail (?)
  username: {
    type: String,
    minlength: 4,
    maxlength: 30,
    required: true,
    unique: true
  },
  // If they sign up with Facebook or Gmail
  // salt and saltedHash should not be required
  salt: {
    type: String,
    required: true,
  },
  saltedHash: {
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
  birth_date: {
    type: String,
  },
  age: {
    type:Number,
    required: true

  },
  gender: String,
  email: {
    type: String,
    unique: true
  },
  country: String,
  // session_ids {Object} for ALL sessions done by this user.
  session_ids: {
    cognitive_centivizer: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CognitiveCentivizer'
    }],
    personal_tv: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PersonalTV'
    }],
    experiential_centivizer: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ExperientialCentivizer'
    }],
    pedal_exerciser: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PedalExerciser'
    }],
    travel_video:[{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TravelVideo'
    }],
  },
  // status {String}  linked to user type described role of this user
  status: String,
  // user_type {String} Used for setting up permission
  // Need to think about it further!
  subscription_status: Boolean,
  // linked_accounts {Array} The caregivers includes staff(s) and family member(s)
  linked_account_ids: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LinkedAccount'
    }],
  requests_to_link:[{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LinkedAccount'
  }]
})

module.exports = mongoose.model('User', userSchema)
