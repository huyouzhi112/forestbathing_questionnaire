"use strict";

const { Sequelize, Model } = require('sequelize');
const sequelize = require('../../../database/connection');
const friendController = require('../../../../controllers/friend')

const uppercaseFirst = str => `${str[0].toUpperCase()}${str.substr(1)}`;
const resident_resident_friends = require('../../models/friends/friend_resident_resident')
//family group request uses polumorphic associations for outsider type
const ENPAU_ENPAU_friend_request = require("../../models/friend_requests/ENPAU_ENPAU_friend_request")
const EPAU_ENPAU_friend_request = require("../../models/friend_requests/EPAU_ENPAU_friend_request")
const EPAU_EP_friend_request = require("../../models/friend_requests/EPAU_EP_friend_request")
const EPAU_EPAU_friend_request = require("../../models/friend_requests/EPAU_EPAU_friend_request")
const EPAU_resident_friend_request = require("../../models/friend_requests/EPAU_resident_friend_request")
const EP_ENPAU_friend_request = require("../../models/friend_requests/EP_ENPAU_friend_request")
const EP_EP_friend_request = require("../../models/friend_requests/EP_EP_friend_request")
const resident_ENPAU_friend_request = require("../../models/friend_requests/resident_ENPAU_friend_request")
const resident_EP_friend_request = require("../../models/friend_requests/resident_EP_friend_request")
const resident_resident_friend_request = require("../../models/friend_requests/resident_resident_friend_request")

const EPAUSQL = require('../../models/external_paying_autonomous_user')
const EPSQL = require('../../models/external_player')
const ENPAUSQL = require('../../models/external_non_paying_autonomous_user')
class Resident extends Model {

  async getAllFriends() {
    const enpaufriends = await this.getENPAUs()
    const epfriends = await this.getEPs()
    let epaufriends = await this.getEPAUs()
    let residentfriends =await sequelize.query(`SELECT * FROM residents AS E, resident_resident_friends as F WHERE F.resident1 = '${this.id}' AND F.resident2 = E.id UNION SELECT * FROM residents AS E, resident_resident_friends as F WHERE F.resident2 = '${this.id}' AND F.resident1 = E.id`)
    epaufriends = epaufriends.concat(enpaufriends)
    epaufriends = epaufriends.concat(residentfriends[0])
    epaufriends = epaufriends.concat(epfriends)
    return epaufriends
  }
  async getAllRequests(){
    const enpaurequests = await this.getResident_ENPAU_friend_requests({include:[{model:ENPAUSQL}]})
    const epaurequests  = await this.getResident_EPAU_friend_requests({include:[{model:EPAUSQL}]})
    let eprequests = await this.getResident_EP_friend_requests({include:[{model:EPSQL}]})
    const residentrequests = await sequelize.query(`SELECT * FROM residents AS E, resident_resident_friends as F WHERE F.resident1 = '${this.id}' AND F.resident2 = E.id UNION SELECT * FROM residents AS E, resident_resident_friends as F WHERE F.resident2 = '${this.id}' AND F.resident1 = E.id`)
    eprequests = eprequests.concat(residentrequests[0])
    eprequests = eprequests.concat(enpaurequests)
    eprequests = eprequests.concat(epaurequests)
    return eprequests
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
        await resident_resident_friends.create({
          resident1: this.id,
          resident2: friend.id
        })
      } else if (friend.user_type == 'EP') {
        await this.addEPs(friend)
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
        await resident_resident_friends.destroy({
          where: {
            resident1: this.id,
            resident2: friend.id
          }
        })
        await resident_resident_friends.destroy({
          where: {
            resident2: this.id,
            resident1: friend.id
          }
        })
      } else if (friend.user_type == 'EP') {
        await this.removeEPs(friend)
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
        request.residentId = this.id
        request.EPAUId = receiver.id
        await EPAU_resident_friend_request.create(request)
      } else if (receiver.user_type == 'ENPAU') {
        request.residentId = this.id
        request.ENPAUId = receiver.id
        await resident_ENPAU_friend_request.create(request)
      } else if (receiver.user_type == 'resident') {
        request.resident1 = this.id
        request.resident2 = receiver.id
        request.fromFirst = true
        await resident_resident_friend_request.create(request)
      } else if (receiver.user_type == 'EP') {
        request.residentId = this.id
        request.EPId = receiver.id
        await resident_EP_friend_request.create(request)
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
module.exports = Resident.init({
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
  canAccessData: Sequelize.BOOLEAN,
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
  createdAt: Sequelize.DATE,
  updatedAt: Sequelize.DATE,
  user_type: {
    type: Sequelize.STRING,
    allowNull: false
  },
  profile_status: Sequelize.STRING, //
}, { sequelize, modelName: 'resident' });

