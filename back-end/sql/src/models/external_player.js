"use strict";

const { Sequelize, Model } = require('sequelize');
const sequelize = require('../../database/connection');

const uppercaseFirst = str => `${str[0].toUpperCase()}${str.substr(1)}`;

//family group request uses polumorphic associations for outsider type
class EP extends Model {

  async getAllFriends(){
    const epaufriends = await this.getEPAUs()
    const enpaufriends = await this.getENPAUs()
    // const epfriends = await 
    const residentfriends = await this.getResidents()
  }
  // getOutsider(options) {
  //   if (!this.outsiderType) return Promise.resolve(null);
  //   const mixinMethodName = `get${uppercaseFirst(this.outsiderType)}`;
  //   return this[mixinMethodName](options);
  // }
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
  createdAt: Sequelize.DATE,
  updatedAt: Sequelize.DATE,
}, { sequelize, modelName: 'EP' });

