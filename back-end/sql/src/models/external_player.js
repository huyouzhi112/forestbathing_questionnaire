"use strict";

const { Sequelize,Op, Model } = require('sequelize');
const sequelize = require('../../database/connection');
const friendController = require('../../../controllers/friend')

const uppercaseFirst = str => `${str[0].toUpperCase()}${str.substr(1)}`;
 
class EP extends Model {

}
module.exports = EP.init({
  id: {
    type: Sequelize.UUID,
    defaultValue: Sequelize.UUIDV4,
    primaryKey: true,
  },

  user_type: {
    type: Sequelize.STRING,
    defaultValue: 'EP',
  },

  username: {
    type: Sequelize.STRING,
    validate: {
      len: [4, 30],
    },
    allowNull: false,
    unique: true,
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

  birth_date: {
    type: Sequelize.DATE,
  },

  age: {
    type: Sequelize.INTEGER,
    validate: {
      min: -1,
      max: 150,
    },
  },

  gender: Sequelize.STRING,

  profile_status: {
    type: Sequelize.STRING,
    allowNull: false,
  },
<<<<<<< HEAD

  street_address:{
    type: Sequelize.STRING,
  },

  city: {
    type: Sequelize.STRING,
  },

  province: {
    type: Sequelize.STRING,
  },

  country: {
    type: Sequelize.STRING,
  },

  postal_code: {
    type: Sequelize.STRING,
  },

=======
  profilePicture: {
    type: Sequelize.UUID,
    references: {
        model: 'photos',
        key: 'id'
    }
},
>>>>>>> 7af8bf4cf20fdabdabf60f62bf9ff18ad783caa7
  createdAt: Sequelize.DATE,
  updatedAt: Sequelize.DATE,
}, { sequelize,paranoid:true, modelName: 'EP' });

