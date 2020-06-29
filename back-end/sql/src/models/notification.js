"use strict";

const {Sequelize, Model, DataTypes} = require('sequelize');
const sequelize = require('../../database/connection');

const uppercaseFirst = str => `${str[0].toUpperCase()}${str.substr(1)}`;

//notification uses polumorphic associations for user type
class Notification extends Model {
    getUser(options) {
      if (!this.userType) return Promise.resolve(null);
      const mixinMethodName = `get${uppercaseFirst(this.userType)}`;
      return this[mixinMethodName](options);
    }
    getRequest(options) {
        if (!this.requestType) return Promise.resolve(null);
        const mixinMethodName = `get${uppercaseFirst(this.requestType)}`;
        return this[mixinMethodName](options);
    }
}

module.exports= Notification.init({
    id: {                                   //identifier
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    userType: DataTypes.STRING,             //user who sees this request, limited to accounts and not profiles
    userId: DataTypes.UUID,

    hasLinkedRequest: DataTypes.BOOLEAN,    
    requestType: DataTypes.STRING,          //request, if any, that the notif is linked to
    requestId: DataTypes.UUID,

    senderType: DataTypes.STRING,           //friend request notifs: who the request is from
    senderId: DataTypes.UUID,

    hasBeenRead: {
      type: DataTypes.BOOLEAN, 
      defaultValue: 0,
    },

    message: DataTypes.STRING,              //notif message 

    hasRedirect: DataTypes.BOOLEAN,         //optional: clicking on the notif takes you to this page
    redirect: DataTypes.STRING,             //note: holds names like "friends" instead of actual URLs

    createdAt: Sequelize.DATE,
    updatedAt: Sequelize.DATE,

}, {sequelize, modelName: 'notification'});

