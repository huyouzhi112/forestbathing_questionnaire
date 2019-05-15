var mongoose = require('mongoose')
var validator = require('validator')
var express = require(‘express’);
var fs = require(‘fs’);
var multer = require('multer');

var userSchema = new mongoose.Schema({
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
  email: {
    type: String,
    unique: true
  },
  country: String,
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
  status: String,
  photo: String,
  audio: String,
  group_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group'
    },
  affiliation_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Affiliation'
  },
  salt: String,
  saltedHash: String,
  userType: String,
  subscriptionStatus: Boolean,
  linkedAccounts: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }//id
})

module.exports = mongoose.model('User', userSchema)
