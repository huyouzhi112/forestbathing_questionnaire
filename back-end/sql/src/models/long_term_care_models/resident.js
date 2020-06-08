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
class Resident extends Model {

  async getAllFriends() {
    const enpaufriends = await this.getENPAUs()
    const epfriends = await this.getEPs()
    const epaufriends = await this.getEPAUs()
    // const enpaufriends =await sequelize.query(`SELECT * FROM enpaus,enpau_enpau_friends INNER JOIN enpau_enpau_friends ON ENPAU.id = enpau_enpau_friend.ENPAU1 OR ENPAU.id = enpau_enpau_friend.ENPAU2 AND (enpau_enpau_friend.ENPAU1='${this.id}' OR enpau_enpau_friends.ENPAU2 ='${this.id}')`)
    //     SELECT 'ENPAU'.'id', ''ENPAU''.'username', 'ENPAU'.'salt', 'ENPAU'.'saltedHash', 'ENPAU'.'first_name', 'ENPAU'.'middle_name', 'ENPAU'.'last_name', 
    // 'ENPAU'.'email', 'ENPAU'.'user_type', 'ENPAU'.'createdAt', 'ENPAU'.'updatedAt', 'ENPAU_ENPAU_friend'.'description' AS 'ENPAU_ENPAU_friend.description', 'ENPAU_ENPAU_friend'.'createdAt' 
    // AS 'ENPAU_ENPAU_friend.createdAt', 'ENPAU_ENPAU_friend'.'updatedAt' AS 'ENPAU_ENPAU_friend.updatedAt', 'ENPAU_ENPAU_friend'.'EPAUId' AS 'ENPAU_ENPAU_friend.EPAUId', 'ENPAU_ENPAU_friend'.'ENPAUId' AS 'ENPAU_ENPAU_friend.ENPAUId' FROM 'ENPAUs' AS 'ENPAU' INNER JOIN 'ENPAU_ENPAU_friend' AS 'ENPAU_ENPAU_friend' 
    // ON 'ENPAU'.'id' = 'ENPAU_ENPAU_friend'.'EPAUId' AND 'ENPAU_ENPAU_friend'.'ENPAU1' = '6056f66c-2a8e-4976-b74c-0abe9212ca4f'
    // const residentfriends = await this.getResidents()
    return epaufriends.concat(enpaufriends).concat(epfriends)//.concat(enpaufriends)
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
      const friendRequestsFromMe = await friendController.checkFriendRequestExists(this, receiver)
      let canSendFriendRequest = true
      if (friendRequestsFromMe) {
        friendRequestsFromMe.forEach((r) => {
          if (r.status == 'Pending') {
            canSendFriendRequest = false
          }
        })
      }
      if (!canSendFriendRequest) {
        throw Error("Already sent a friend request to that person")
      }
      const friendRequestsFromFriend = await friendController.checkFriendRequestExists(receiver, this)
      if (friendRequestsFromFriend) {
        friendRequestsFromFriend.forEach((r) => {
          if (r.status == 'Pending') {
            canSendFriendRequest = false
          }
        })
      }
      if (!canSendFriendRequest) {
        throw Error("That person already sent a friend request to you")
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
          if (request[propertyName] != this.id) {
            throw Error(`${this.id} is not the receiver of the request`)
          }
        } else {
          throw Error(`${this.id} is not the receiver of the request`)
        }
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
          if (request[propertyName] != this.id) {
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
}, { sequelize, modelName: 'resident' });

