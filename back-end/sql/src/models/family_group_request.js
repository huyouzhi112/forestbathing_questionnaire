"use strict";

const {Sequelize, Model, DataTypes} = require('sequelize');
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
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    outsiderType: DataTypes.STRING,
    outsiderId: {
      type: DataTypes.UUID,
    },
    fromManager: DataTypes.BOOLEAN,
    fromOutsider: DataTypes.BOOLEAN,
    status: DataTypes.STRING, //fulfilled/pending/rejected
}, {sequelize, modelName: 'familyGroupRequest'});

