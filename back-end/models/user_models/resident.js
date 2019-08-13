var mongoose = require('mongoose')
var validator = require('validator')
var express = require('express');
var fs = require('fs');
// var multer = require('multer');

var residentSchema = new mongoose.Schema({
  // username {String}  userID from Facebook and Gmail (?)
  username: {
    type: String,
    minlength: 4,
    maxlength: 30,
    unique: true
  },
  // If they sign up with Facebook or Gmail
  // salt and saltedHash should not be required
  salt: String,
  saltedHash: String,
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
    required: true
  },
  age: Number,
  gender: String,
  email: {
    type: String,
    unique: true
  },
  country: String,
  education:String,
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
  // photo: [String],
  // audio: [String],
  group_ids: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group'
    }],
  affiliation_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Affiliation'
  },
  // user_type {String} Used for setting up permission
  // Need to think about it further!
  subscription_status: Boolean,
  // linked_accounts {Array} The caregivers includes staff(s) and family member(s)
  linked_account_ids: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
})

module.exports = mongoose.model('Resident', residentSchema)
