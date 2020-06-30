"use strict";

const { Sequelize, Model,Op } = require('sequelize');
const sequelize = require('../../../database/connection');
const friendController = require('../../../../controllers/friend')
const uppercaseFirst = str => `${str[0].toUpperCase()}${str.substr(1)}`;

class Resident extends Model {

}
const ResidentModel = Resident.init({
  id: {
    type: Sequelize.UUID,
    defaultValue: Sequelize.UUIDV4,
    primaryKey: true,
  },
  username: {
    type: Sequelize.STRING,
    validate: {
      len: [1, 30]
    },
    unique: true,
    allowNull: false
  },
  // canAccessData: Sequelize.BOOLEAN,
  // salt: {
  //   type: Sequelize.STRING,
  //   allowNull: false
  // },
  // saltedHash: {
  //   type: Sequelize.STRING,
  //   allowNull: false
  // },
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
    // allowNull: false
  },
  age: {
    type: Sequelize.INTEGER,
    validate: {
      min: -1,
      max: 150
    }
  },
  gender: Sequelize.STRING,
  email: {
    type: Sequelize.STRING,
    // unique: true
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
  createdAt: Sequelize.DATE,
  updatedAt: Sequelize.DATE,
  user_type: {
    type: Sequelize.STRING,
    allowNull: false,
    defaultValue:"resident"
  },
  profile_status: Sequelize.STRING, //
  profilePicture: {
    type: Sequelize.UUID,
    references: {
        model: 'photos',
        key: 'id'
    }
},
}, { sequelize, paranoid:true,modelName: 'resident' });
module.exports = ResidentModel