var mongoose = require('mongoose')
var validator = require('validator')
var express = require('express');
var fs = require('fs');
// var multer = require('multer');

var systemSchema = new mongoose.Schema({
  // username {String}  userID from Facebook and Gmail (?)
  username: {
    type: String,
    required: true,
    unique: true
  },
  // If they sign up with Facebook or Gmail
  // salt and saltedHash should not be required
  salt: {
    type: String,
    required: true,
  },
  saltedHash:{
    type: String,
    required: true,
  }
})

module.exports = mongoose.model('System', systemSchema)
