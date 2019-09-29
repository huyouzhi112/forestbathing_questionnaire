var mongoose = require('mongoose')
var validator = require('validator')
var express = require('express');
var fs = require('fs');
// var multer = require('multer');

var linkedAccountSchema = new mongoose.Schema({
    // username {String}  userID from Facebook and Gmail (?)
    username: {
        type: String,
        required: true,
        minlength: 4,
        maxlength: 30,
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
        required: true
    },
    age: Number,
    gender: String,
    email: {
        type: String,
        unique: true
    },
    country: String,
    // session_ids {Object} for ALL sessions done by this user.
    // status {String}  linked to user type described role of this user
    // status: String,
    // photo: [String],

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

module.exports = mongoose.model('LinkedAccount', linkedAccountSchema)
