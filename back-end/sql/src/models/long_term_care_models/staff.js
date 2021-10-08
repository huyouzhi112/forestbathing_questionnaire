"use strict";

const Sequelize = require('sequelize')
const sequelize = require('../../../database/connection')

const staff = sequelize.define("staff",{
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
    type: Sequelize.DATE,
    allowNull: false
  },
  age:{
    type: Sequelize.INTEGER,
    validate:{
      min:-1,
      max:150
    }
  },
  gender: Sequelize.STRING,
  email: {
    type: Sequelize.STRING,
    unique: true
  },
  phone: {
    type: Sequelize.STRING,
    allowNull:true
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
  user_type: {
    type: Sequelize.STRING,
    allowNull:false
  },
},{
  // indexes:[{fields:['affiliation_id']}]
})

console.log(staff)
module.exports = staff