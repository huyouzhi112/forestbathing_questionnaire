const mongoose = require('mongoose')

const adminSchema = new mongoose.Schema({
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
      type:String,
      required:true,
    },
  saltedHash: {
    type:String,
    required:true,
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
  age: Number,
  gender: String,
  email: {
    type: String,
    unique: true
  },
  country: String,
  // status {String}  linked to user type described role of this user
  // photo: [String],
  affiliation_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Affiliation'
  },
  original_admin:Boolean,
  subscription_status: Boolean
  // user_type {String} Used for setting up permission
  // Need to think about it further!
  // linked_accounts {Array} The caregivers includes staff(s) and family member(s)

})

module.exports = mongoose.model('Admin', adminSchema)
