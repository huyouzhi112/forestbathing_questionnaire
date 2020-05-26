"use strict";

//var mongoose = require('mongoose')
const Sequelize = require('sequelize');
const sequelize = require('../../../database/connection');

module.exports = sequelize.define('user', {
  
  id: {
    type: Sequelize.UUID,
    defaultValue:Sequelize.UUIDV4,
    primaryKey: true,
  },

  username: {
    type: Sequelize.STRING,
    validate: {
      len: [4, 30],
    },
    allowNull: false,
    unique: true,
  },

  salt: {
    type: Sequelize.STRING,
    allowNull: false,
  },

  saltedHash: {
    type: Sequelize.STRING,
    allowNull: false,
  },

  first_name: {
    type: Sequelize.STRING,
    allowNull: false,
  },

  middle_name: Sequelize.STRING,

  last_name: {
    type: Sequelize.STRING,
    allowNull: false,
  },

  birth_date: {           //no required tag in original
    type: Sequelize.DATE,
    //allowNull: false,
  },

  age:{
    type: Sequelize.INTEGER,
    validate:{
      min: -1,
      max: 150,
    },
    allowNull: false,     //required in original (different from resident.js)
  },

  gender: Sequelize.STRING,

  email: {
    type: Sequelize.STRING,
    unique: true,
  },

  country: Sequelize.STRING,

  //session_ids: {},        //will be taken care of in relations.js?

  // status: Sequelize.STRING,

  // subscription_status: Sequelize.BOOLEAN,

  //linked_account_ids: {},

  //requests_to_link: {},

  createdAt:Sequelize.DATE,

  updatedAt:Sequelize.DATE,
}, 
{
  //indices?
});
//var userSchema = new mongoose.Schema({
  // username {String}  userID from Facebook and Gmail (?)
  // username: {
  //   type: String,
  //   minlength: 4,
  //   maxlength: 30,
  //   required: true,
  //   unique: true
  // },
  // If they sign up with Facebook or Gmail
  // salt and saltedHash should not be required
  // salt: {
  //   type: String,
  //   required: true,
  // },
  // saltedHash: {
  //   type: String,
  //   required: true,
  // },
  // first_name: {
  //   type: String,
  //   required: true
  // },
  // middle_name: String,
  // last_name: {
  //   type: String,
  //   required: true
  // },
  // birth_date: {
  //   type: String,
  // },
  // age: {
  //   type:Number,
  //   required: true

  // },
  // gender: String,
  // email: {
  //   type: String,
  //   unique: true
  // },
  // country: String,
  // session_ids {Object} for ALL sessions done by this user.
  // session_ids: {
  //   cognitive_centivizer: [{
  //     type: mongoose.Schema.Types.ObjectId,
  //     ref: 'CognitiveCentivizer'
  //   }],
  //   personal_tv: [{
  //     type: mongoose.Schema.Types.ObjectId,
  //     ref: 'PersonalTV'
  //   }],
  //   experiential_centivizer: [{
  //     type: mongoose.Schema.Types.ObjectId,
  //     ref: 'ExperientialCentivizer'
  //   }],
  //   pedal_exerciser: [{
  //     type: mongoose.Schema.Types.ObjectId,
  //     ref: 'PedalExerciser'
  //   }],
  //   travel_video:[{
  //     type: mongoose.Schema.Types.ObjectId,
  //     ref: 'TravelVideo'
  //   }],
  // },
  // status {String}  linked to user type described role of this user
  // status: String,
  // user_type {String} Used for setting up permission
  // Need to think about it further!
  // subscription_status: Boolean,
  // linked_accounts {Array} The caregivers includes staff(s) and family member(s)
  // linked_account_ids: [{
  //     type: mongoose.Schema.Types.ObjectId,
  //     ref: 'LinkedAccount'
  //   }],
  // requests_to_link:[{
  //   type: mongoose.Schema.Types.ObjectId,
  //   ref: 'LinkedAccount'
  // }]
// })

// module.exports = mongoose.model('User', userSchema)
