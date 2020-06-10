"use strict";

const { Sequelize,Op, Model } = require('sequelize');
const sequelize = require('../../database/connection');
const friendController = require('../../../controllers/friend')

const uppercaseFirst = str => `${str[0].toUpperCase()}${str.substr(1)}`;
const ep_ep_friends = require('../models/friends/friend_EP_EP')
//family group request uses polumorphic associations for outsider type
const ENPAU_ENPAU_friend_request = require("../models/friend_requests/ENPAU_ENPAU_friend_request")
const EPAU_ENPAU_friend_request = require("../models/friend_requests/EPAU_ENPAU_friend_request")
const EPAU_EP_friend_request = require("../models/friend_requests/EPAU_EP_friend_request")
const EPAU_EPAU_friend_request = require("../models/friend_requests/EPAU_EPAU_friend_request")
const EPAU_resident_friend_request = require("../models/friend_requests/EPAU_resident_friend_request")
const EP_ENPAU_friend_request = require("../models/friend_requests/EP_ENPAU_friend_request")
const EP_EP_friend_request = require("../models/friend_requests/EP_EP_friend_request")
const resident_ENPAU_friend_request = require("../models/friend_requests/resident_ENPAU_friend_request")
const resident_EP_friend_request = require("../models/friend_requests/resident_EP_friend_request")
const resident_resident_friend_request = require("../models/friend_requests/resident_resident_friend_request")

const EPAUSQL = require('../models/external_paying_autonomous_user')
const ENPAUSQL = require('../models/external_non_paying_autonomous_user')
const ResidentSQL = require('../models/long_term_care_models/resident')
class EP extends Model {

  async getAllFriends() {
    const enpaufriends = await this.getENPAUs()
    const epaufriends = await this.getEPAUs()
    const epfriends = await sequelize.query(`SELECT * FROM eps AS E, ep_ep_friends as F WHERE F.EP1 = '${this.id}' AND F.EP2 = E.id UNION SELECT * FROM eps AS E, ep_ep_friends as F WHERE F.EP2 = '${this.id}' AND F.EP1 = E.id`)
    let residentfriends = await this.getResidents()
    residentfriends = residentfriends.concat(enpaufriends)
    residentfriends = residentfriends.concat(epaufriends)
    residentfriends = residentfriends.concat(epfriends[0])
    return residentfriends
  }
  async getAllRequests(){
    try{
    const enpaurequests = await this.getEP_ENPAU_friend_requests({ include: { all: true }})
    const epaurequests = await this.getEPAU_EP_friend_requests({ include: { all: true }})
    const eprequests = await EP_EP_friend_request.findAll({where:{
      [Op.or]:[{EP1:this.id},{EP2:this.id}]
    },
    include: { all: true }
  })
    let residentrequests = await this.getResident_EP_friend_requests({ include: { all: true }})
    residentrequests = residentrequests.concat(eprequests)
    residentrequests = residentrequests.concat(epaurequests)
    residentrequests = residentrequests.concat(enpaurequests)
    return residentrequests  
    }
    catch(e){
      throw e
    }
  }
  async addFriend(friend) {
    try {
      const areFriends = await friendController.checkAlreadyFriends(this, friend)
      if (areFriends) {
        throw Error("Already Friends")
      }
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
    catch (e) {
      throw e
    }
  }
  async removeFriend(friend) {
    try {
      const areFriends = await friendController.checkAlreadyFriends(this, friend)
      if (!areFriends) {
        throw Error("Not Friends")
      }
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
        await ep_ep_friends.destroy({
          where: {
            EP2: this.id,
            EP1: friend.id
          }
        })
      } else {
        throw Error("Invalid friend type")
      }
    } catch (e) {
      throw e
    }

  }
  async sendFriendRequestTo(receiver) {
    try {
      // Cannot send a request if either person has sent a friend request that is still pending
      const friendRequests = await friendController.checkFriendRequestExists(this, receiver)
      let canSendFriendRequest = true
      if (friendRequests) {
        friendRequests.forEach((r) => {
          if (r.status == 'Pending') {
            canSendFriendRequest = false
          }
        })
      }
      if (!canSendFriendRequest) {
        throw Error("Friend request already exists between users")
      }
      const areFriends = await friendController.checkAlreadyFriends(this, receiver)
      if (areFriends) {
        throw Error("Already Friends")
      }
      const request = {
        status: "Pending",
        requestorType: this.user_type,
        receiverType: receiver.user_type,
      }
      if (receiver.user_type == 'EPAU') {
        request.EPId = this.id
        request.EPAUId = receiver.id
        await EPAU_EP_friend_request.create(request)
      } else if (receiver.user_type == 'ENPAU') {
        request.EPId = this.id
        request.ENPAUId = receiver.id
        await EP_ENPAU_friend_request.create(request)
      } else if (receiver.user_type == 'resident') {
        request.EPId = this.id
        request.residentId = receiver.id
        await resident_EP_friend_request.create(request)
      } else if (receiver.user_type == 'EP') {
        request.EP1 = this.id
        request.EP2 = receiver.id
        request.fromFirst = true
        await EP_EP_friend_request.create(request)
      } else {
        throw Error("Invalid friend type")
      }
    } catch (e) {
      throw e
    }

  }
  async respondToAFriendRequest(requestor, accepted) {
    try {
      const friendRequestsFromFriend = await friendController.checkFriendRequestExists(requestor, this)
      let request
      if (friendRequestsFromFriend) {
        // There will only be one Pending friend request between these two people
        friendRequestsFromFriend.forEach((r) => {
          if (r.status == 'Pending') {
            request = r
          }
        })
      }
      if (!request) {
        throw Error(`There's no friend request sent from  ${requestor.id} to ${this.id}`)
      }
      // Check if the request is directed towards you?
      if (request.fromFirst) {
        // requestor is 1, recevievr is 2
        let propertyName
        if (request.receiverType == "EP") {
          propertyName = 'EP2'
        } else if (request.receiverType == 'EPAU') {
          propertyName = 'EPAU2'
        } else if (request.receiverType == 'ENPAU') {
          propertyName = 'ENPAU2'
        } else if (request.receiverType == 'Resident') {
          propertyName = 'resident2'
        }
        if (request[propertyName] != this.id) {
          throw Error(`${this.id} is not the receiver of the request`)
        }
      } else {
        // Check your supposed to be receiving it
        if (request.receiverType == this.user_type) {
          let propertyName
          if (request.receiverType == "EP") {
            propertyName = 'EPId'
          } else if (request.receiverType == 'EPAU') {
            propertyName = 'EPAUId'
          } else if (request.receiverType == 'ENPAU') {
            propertyName = 'ENPAUId'
          } else if (request.receiverType == 'Resident') {
            propertyName = 'residentId'
          }
          if ( request[propertyName] != this.id) {
            throw Error(`${this.id} is not the receiver of the request`)
          }
        } else {
          throw Error(`${this.id} is not the receiver of the request`)
        }
      }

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
    } catch (e) {
      throw e
    }
  }
  async revokeRequestSentTo(receiver){
    try {
      // Find the request between you
      const friendRequestsFromFriend = await friendController.checkFriendRequestExists(this, receiver)
      let request
      if (friendRequestsFromFriend) {
        // There will only be one Pending friend request between these two people
        friendRequestsFromFriend.forEach((r) => {
          if (r.status == 'Pending') {
            request = r
          }
        })
      }
      if (!request) {
        throw Error(`There's no friend request sent from  ${this.id} to ${receiver.id}`)
      }
      // Check if the request is sent from you?
      if (request.fromFirst) {
        // requestor is 1, recevievr is 2
        let propertyName
        if (request.requestorType == "EP") {
          propertyName = 'EP1'
        } else if (request.requestorType == 'EPAU') {
          propertyName = 'EPAU1'
        } else if (request.requestorType == 'ENPAU') {
          propertyName = 'ENPAU1'
        } else if (request.requestorType == 'Resident') {
          propertyName = 'resident1'
        }
        if (request.requestorType != this.user_type || request[propertyName] != this.id) {
          throw Error(`${this.id} is not the requestor of the request`)
        }
      } else {
        // Check your supposed to be receiving it
        if (request.requestorType == this.user_type) {
          let propertyName
          if (request.requestorType == "EP") {
            propertyName = 'EPId'
          } else if (request.requestorType == 'EPAU') {
            propertyName = 'EPAUId'
          } else if (request.requestorType == 'ENPAU') {
            propertyName = 'ENPAUId'
          } else if (request.requestorType == 'Resident') {
            propertyName = 'residentId'
          }
          if (request[propertyName] != this.id) {
            throw Error(`${this.id} is not the requestor of the request`)
          }
        } else {
          throw Error(`${this.id} is not the requestor of the request`)
        }
      }
      request.status = 'Revoked Request'
      await request.save()
    } catch (e) {
      throw e
    }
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

