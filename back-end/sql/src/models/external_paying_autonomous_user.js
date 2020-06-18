"use strict";

const { Sequelize, Model,Op } = require('sequelize');
const sequelize = require('../../database/connection');
const friendController = require('../../../controllers/friend')

const uppercaseFirst = str => `${str[0].toUpperCase()}${str.substr(1)}`;

class EPAU extends Model {
/* 
  async getAllFriends() {
    const enpaufriends = await this.getENPAU_friends()
    const epfriends = await this.getEP_friends()
    // const epaufriends =await sequelize.query(`SELECT * FROM epaus AS E, epau_epau_friends as F WHERE F.EPAU1 = '${this.id}' AND F.EPAU2 = E.id UNION SELECT * FROM epaus AS E, epau_epau_friends as F WHERE F.EPAU2 = '${this.id}' AND F.EPAU1 = E.id`)
    let epau1friends =await this.getEPAU1_friends()
    let epau2friends =await this.getEPAU2_friends()
    let residentfriends = await this.getResident_friends()
    residentfriends = residentfriends.concat(enpaufriends)
    residentfriends = residentfriends.concat(epau1friends)
    residentfriends = residentfriends.concat(epau2friends)
    residentfriends = residentfriends.concat(epfriends)
    return residentfriends
  }
  async getAllRequests(){
    const epaurequests  =await sequelize.models.EPAU_EPAU_friend_request.findAll({where:{
      [Op.or]:[{EPAU1:this.id},{EPAU2:this.id}]
    },
     include: ['EPAU1_FR','EPAU2_FR']
    })
    const enpaurequests = await this.getEPAU_ENPAU_friend_requests({ include: [sequelize.models.EPAU,sequelize.models.ENPAU]})
    const eprequests = await this.getEPAU_EP_friend_requests({ include: [sequelize.models.EPAU,sequelize.models.EP]})
    let residentrequests = await this.getEPAU_resident_friend_requests({ include: [sequelize.models.resident,sequelize.models.EPAU]})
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
        await sequelize.models.EPAU_EPAU_friend.create({
          EPAU1: this.id,
          EPAU2: friend.id
        })
      } else if (friend.user_type == 'ENPAU') {

        await this.addENPAU_friends(friend)

      } else if (friend.user_type == 'Resident') {
        // await this.addResidents(friend)
        await sequelize.models.EPAU_resident_friend.create({
          EPAUId: this.id,
          residentId: friend.id
        })
      } else if (friend.user_type == 'EP') {
        // await this.addEPs(friend)
        await sequelize.models.EPAU_EP_friend.create({
          EPAUId: this.id,
          EPId: friend.id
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
        await sequelize.models.EPAU_EPAU_friend.destroy({
          where: {
            EPAU1: this.id,
            EPAU2: friend.id
          }
        })
        await sequelize.models.EPAU_EPAU_friend.destroy({
          where: {
            EPAU2: this.id,
            EPAU1: friend.id
          }
        })

      } else if (friend.user_type == 'ENPAU') {

        await this.removeENPAU_friends(friend)

      } else if (friend.user_type == 'Resident') {
        await sequelize.models.EPAU_resident_friend.destroy({where:{
          EPAUId: this.id,
          residentId: friend.id
        }})
      } else if (friend.user_type == 'EP') {
        await sequelize.models.EPAU_EP_friend.destroy({where:{
          EPAUId: this.id,
          EPId: friend.id
        }})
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
        request.EPAU1 = this.id
        request.EPAU2 = receiver.id
        request.fromFirst = true
        await sequelize.models.EPAU_EPAU_friend_request.create(request)
      } else if (receiver.user_type == 'ENPAU') {
        request.EPAUId = this.id
        request.ENPAUId = receiver.id
        await sequelize.models.EPAU_ENPAU_friend_request.create(request)
      } else if (receiver.user_type == 'Resident') {
        request.EPAUId = this.id
        request.residentId = receiver.id
        await sequelize.models.EPAU_resident_friend_request.create(request)
      } else if (receiver.user_type == 'EP') {
        request.EPAUId = this.id
        request.EPId = receiver.id
        await sequelize.models.EPAU_EP_friend_request.create(request)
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

module.exports = EPAU.init({
  id: {
    type: Sequelize.UUID,
    defaultValue: Sequelize.UUIDV4,
    primaryKey: true,
  },
  username: {
    type: Sequelize.STRING,
    validate: {
      len: [4, 30]
    },
    unique: true,
    allowNull: false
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
    allowNull: false
  },
  middle_name: Sequelize.STRING,
  last_name: {
    type: Sequelize.STRING,
    allowNull: false
  },
  email: {
    type: Sequelize.STRING,
    // unique: true
  },
  user_type: {
    type: Sequelize.STRING,
    allowNull: false,
    defaultValue: 'EPAU',

  },
  numberOfSubscriptions:{
    type:Sequelize.INTEGER,
    allowNull:false,
    defaultValue:0
  },
  createdAt: Sequelize.DATE,
  updatedAt: Sequelize.DATE,

}, { sequelize,paranoid:true, modelName: 'EPAU' });


