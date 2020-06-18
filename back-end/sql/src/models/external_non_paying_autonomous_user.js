"use strict";

const { Sequelize, Model,Op} = require('sequelize');
const sequelize = require('../../database/connection');
const friendController = require('../../../controllers/friend')

const uppercaseFirst = str => `${str[0].toUpperCase()}${str.substr(1)}`;


//family group request uses polumorphic associations for outsider type
class ENPAU extends Model {
/* 
  async getAllFriends() {

    const epaufriends = await this.getEPAU_friends()
    const epfriends = await this.getEP_friends()
    let enpau1friends =await this.getENPAU1_friends()
    let enpau2friends =await this.getENPAU2_friends()
    // const enpaufriends = await sequelize.query(`SELECT * FROM enpaus AS E, sequelize.models.ENPAU_ENPAU_friend as F WHERE F.ENPAU1 = '${this.id}' AND F.ENPAU2 = E.id UNION SELECT * FROM enpaus AS E, sequelize.models.ENPAU_ENPAU_friend as F WHERE F.ENPAU2 = '${this.id}' AND F.ENPAU1 = E.id`)
    let residentfriends = await this.getResident_friends()
    residentfriends = residentfriends.concat(enpau1friends)
    residentfriends = residentfriends.concat(enpau2friends)
    residentfriends = residentfriends.concat(epaufriends)
    residentfriends = residentfriends.concat(epfriends)
    return residentfriends
  }
  async getAllRequests(){
    const enpaurequests  =await sequelize.models.ENPAU_ENPAU_friend_request.findAll({where:{
      [Op.or]:[{ENPAU1:this.id},{ENPAU2:this.id}]
    },
     include: ['ENPAU1_FR','ENPAU2_FR']
    })
    const epaurequests = await this.getEPAU_ENPAU_friend_requests({ include: [sequelize.models.EPAU,sequelize.models.ENPAU]})
    const eprequests = await this.getEP_ENPAU_friend_requests({ include: [sequelize.models.ENPAU,sequelize.models.EP]})
    let residentrequests = await this.getResident_ENPAU_friend_requests({ include: [sequelize.models.resident,sequelize.models.ENPAU]})
    residentrequests = residentrequests.concat(enpaurequests)
    residentrequests = residentrequests.concat(epaurequests)
    residentrequests = residentrequests.concat(eprequests)
    return residentrequests
  }
  async addFriend(friend) {
    try {
      const areFriends = await friendController.checkAlreadyFriends(this, friend)
      if (areFriends) {
        throw Error("Already Friends")
      }
      if (friend.user_type == 'EPAU') {
        await this.addEPAU_friends(friend)
      } else if (friend.user_type == 'ENPAU') {
        await sequelize.models.ENPAU_ENPAU_friend.create({
          ENPAU1: this.id,
          ENPAU2: friend.id
        })
      } else if (friend.user_type == 'Resident') {
        await this.addResident_friends(friend)
      } else if (friend.user_type == 'EP') {
        await this.addEP_friends(friend)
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
        await this.removeEPAU_friends(friend)
      } else if (friend.user_type == 'ENPAU') {
        await sequelize.models.ENPAU_ENPAU_friend.destroy({
          where: {
            ENPAU1: this.id,
            ENPAU2: friend.id
          }
        })
        await sequelize.models.ENPAU_ENPAU_friend.destroy({
          where: {
            ENPAU2: this.id,
            ENPAU1: friend.id
          }
        })
      } else if (friend.user_type == 'Resident') {
        await this.removeResident_friends(friend)
      } else if (friend.user_type == 'EP') {
        await this.removeEP_friends(friend)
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
        request.ENPAUId = this.id
        request.EPAUId = receiver.id
        await sequelize.models.EPAU_ENPAU_friend_request.create(request)
      } else if (receiver.user_type == 'ENPAU') {
        request.ENPAU1 = this.id
        request.ENPAU2 = receiver.id
        request.fromFirst = true
        await sequelize.models.ENPAU_ENPAU_friend_request.create(request)
      } else if (receiver.user_type == 'Resident') {
        request.ENPAUId = this.id
        request.residentId = receiver.id
        await sequelize.models.resident_ENPAU_friend_request.create(request)
      } else if (receiver.user_type == 'EP') {
        request.ENPAUId = this.id
        request.EPId = receiver.id
        await sequelize.models.EP_ENPAU_friend_request.create(request)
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
        console.log(request.receiverType , this.user_type)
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
          console.log( request[propertyName], this.id)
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
  } */
  // getOutsider(options) {
  //   if (!this.outsiderType) return Promise.resolve(null);
  //   const mixinMethodName = `get${uppercaseFirst(this.outsiderType)}`;
  //   return this[mixinMethodName](options);
  // }
}

module.exports = ENPAU.init({
  id: {
    type: Sequelize.UUID,
    defaultValue: Sequelize.UUIDV4,
    primaryKey: true,
  },

  user_type: {
    type: Sequelize.STRING,
    defaultValue: 'ENPAU',
  },

  username: {
    type: Sequelize.STRING,
    validate: {
      len: [4, 30],
    },
    allowNull: false,
    unique: true,
  },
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
    allowNull: false,
  },

  middle_name: Sequelize.STRING,

  last_name: {
    type: Sequelize.STRING,
    allowNull: false,
  },

  // birth_date: {
  //   type: Sequelize.DATE,
  // },

  // age: {
  //   type: Sequelize.INTEGER,
  //   validate: {
  //     min: -1,
  //     max: 150,
  //   },
  // },

  // gender: Sequelize.STRING,
  createdAt: Sequelize.DATE,
  updatedAt: Sequelize.DATE,
}, { sequelize,paranoid:true, modelName: 'ENPAU' });

