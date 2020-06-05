"use strict";

const { Sequelize, Model } = require('sequelize');
const sequelize = require('../../database/connection');

const uppercaseFirst = str => `${str[0].toUpperCase()}${str.substr(1)}`;

class EP extends Model {
  async getAllFriends(){
    const epaufriends = await this.getEPAUs()
    const enpaufriends = await this.getENPAUs()
    // const epfriends = await 
    const residentfriends = await this.getResidents()
  }
  async addFriend(friend) {
    if (friend.user_type == 'EPAU') {
      await this.addEPAUs(friend)
    } else if (friend.user_type == 'ENPAU') {
      await this.addENPAUs(friend)
    } else if (friend.user_type == 'resident') {
      await this.addResidents(friend)
    } else if (friend.user_type == 'EP') {
      await ep_ep_friends.create({
        EP1: this.id,
        EP2: friend.id
      })
    } else {
      throw Error("Invalid friend type")
    }
  }
  async removeFriend(friend) {
    if (friend.user_type == 'EPAU') {
      await this.removeEPAUs(friend)
    } else if (friend.user_type == 'ENPAU') {
      await this.removeENPAUs(friend)
    } else if (friend.user_type == 'resident') {
      await this.removeResidents(friend)
    } else if (friend.user_type == 'EP') {
      await ep_ep_friends.destroy({
        where: {
          EP1: this.id,
          EP2: friend.id
        }
      })
    } else {
      throw Error("Invalid friend type")
    }
  }
  async sendFriendRequestTo(receiver) {
    const request = {
      status: "Pending",
      requestorType: this.user_type,
      receiverType: receiver.user_type,
    }
    if (receiver.user_type == 'EPAU') {
      request.EPId = this.id
      request.EPAUId = receiver.id
      await EPAU_EP_friend_requests.create(request)
    } else if (receiver.user_type == 'ENPAU') {
      request.EPId = this.id
      request.ENPAUId = receiver.id
      await EP_ENPAU_friend_requests.create(request)
    } else if (receiver.user_type == 'resident') {
      request.EPId = this.id
      request.residentId = receiver.id
      await resident_EP_friend_requests.create(request)
    } else if (receiver.user_type == 'EP') {
      request.EP1 = this.id
      request.EP2 = receiver.id
      request.fromFirst = true
      await EP_EP_friend_requests.create(request)
    } else {
      throw Error("Invalid friend type")
    }
  }
  async respondToAFriendRequest(request, requestor, accepted) {

    if (accepted) {
      request.status = "Accepted"
      await request.save()
    } else {
      request.status = "Rejected"
      await request.save()
      return
    }
    // Make a new friend now
    await this.addFriend(requestor)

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

