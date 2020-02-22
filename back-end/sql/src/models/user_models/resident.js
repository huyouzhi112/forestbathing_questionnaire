const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')

module.exports= sequelize.define("resident",{
  id: {
    type: Sequelize.UUID,
    defaultValue:Sequelize.UUIDV4,
    primaryKey: true,
  },
  username: {
    type: Sequelize.STRING,
    validate: {
      len: [4, 30]
    },
    unique: true,
    allowNull: false
  },
  salt: {
    type: Sequelize.STRING,
    allowNull: false
  },
  saltedHash: {
    type: Sequelize.STRING,
    allowNull: false
  },
  first_name: {
    type: Sequelize.STRING,
    allowNull: false
  },
  middle_name: Sequelize.STRING,
  last_name: {
    type: Sequelize.STRING,
    allowNull: false
  },
  birth_date: {
    type: Sequelize.STRING,
    allowNull: false
  },
  age:{
    type: Sequelize.INTEGER,
    validate:{
      min:0,
      max:150
    }
  },
  gender: Sequelize.STRING,
  email: {
    type: Sequelize.STRING,
    unique: true
  },
  country: Sequelize.STRING,
  education: Sequelize.STRING,
  // affiliation_id: {
  //   type: Sequelize.INTEGER,
  //   references: {
  //     model: 'affiliation',
  //     key: 'id'
  //   },
  //   allowNull:false
  // },
  createdAt:Sequelize.DATE,
  updatedAt:Sequelize.DATE,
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
  // status: Sequelize.STRING,
  // photo: [String],
  // audio: [String],
  // group_ids: [{
  //     type: mongoose.Schema.Types.ObjectId,
  //     ref: 'Group'
  //   }],

  // user_type {String} Used for setting up permission
  // Need to think about it further!
  // subscription_status: Boolean,
  // linked_accounts {Array} The caregivers includes staff(s) and family member(s)
  // linked_account_ids: [{
  //     type: mongoose.Schema.Types.ObjectId,
  //     ref: 'User'
  //   }]
},
{
    // indexes:[{fields:['affiliation_id']}]
})

