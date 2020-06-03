"use strict";

const {Sequelize, Model} = require('sequelize');
const sequelize = require('../../database/connection');

const uppercaseFirst = str => `${str[0].toUpperCase()}${str.substr(1)}`;

//family group request uses polumorphic associations for outsider type
class FamilyGroupRequest extends Model {
    getOutsider(options) {
      if (!this.outsiderType) return Promise.resolve(null);
      const mixinMethodName = `get${uppercaseFirst(this.outsiderType)}`;
      return this[mixinMethodName](options);
    }
}

module.exports= FamilyGroupRequest.init({
    outsiderType: Sequelize.STRING,
    outsiderId: Sequelize.INTEGER,
    fromManager: Sequelize.BOOLEAN,
    fromOutsider: Sequelize.BOOLEAN,
    status: Sequelize.STRING, //fulfilled/pending/rejected
}, {sequelize, modelName: 'familyGroupRequest'});

