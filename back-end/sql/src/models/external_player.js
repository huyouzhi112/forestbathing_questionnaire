"use strict";

const { Sequelize,Op, Model } = require('sequelize');
const sequelize = require('../../database/connection');
const friendController = require('../../../controllers/friend')

const uppercaseFirst = str => `${str[0].toUpperCase()}${str.substr(1)}`;
 
class EP extends Model {

/*   async getAllFriends() {
    const enpaufriends = await this.getENPAU_friends()
    const epaufriends = await this.getEPAU_friends()
    const ep1friends = await this.getEP1_friends()
    const ep2friends = await this.getEP2_friends()
    let residentfriends = await this.getResident_friends()
    residentfriends = residentfriends.concat(enpaufriends)
    residentfriends = residentfriends.concat(epaufriends)
    residentfriends = residentfriends.concat(ep1friends)
    residentfriends = residentfriends.concat(ep2friends)
    return residentfriends
  }
  async getAllRequests(){
    try{
    const enpaurequests = await this.getEP_ENPAU_friend_requests({ include: [sequelize.models.ENPAU,sequelize.models.EP]})
    const epaurequests = await this.getEPAU_EP_friend_requests({ include: [sequelize.models.EPAU,sequelize.models.EP]})
    const eprequests = await sequelize.models.EP_EP_friend_request.findAll({where:{
      [Op.or]:[{EP1:this.id},{EP2:this.id}]
    },
    include:  ['EP1_FR','EP2_FR']
  })
    let residentrequests = await this.getResident_EP_friend_requests({ include: [sequelize.models.resident,sequelize.models.EP]})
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
        await sequelize.models.EPAU_EP_friend.create({
          EPId: this.id,
          EPAUId: friend.id
        })
      } else if (friend.user_type == 'ENPAU') {

        await this.addENPAU_friends(friend)

      } else if (friend.user_type == 'Resident') {
        await this.addResident_friends(friend)
      } else if (friend.user_type == 'EP') {
        await sequelize.models.EP_EP_friend.create({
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
        await sequelize.models.EPAU_EP_friend.destroy({
          where: {
            EPId: this.id,
            EPAUId: friend.id
          }
        })
      } else if (friend.user_type == 'ENPAU') {

        await this.removeENPAU_friends(friend)

      } else if (friend.user_type == 'Resident') {
        await this.removeResident_friends(friend)
      } else if (friend.user_type == 'EP') {

        await sequelize.models.EP_EP_friend.destroy({
          where: {
            EP1: this.id,
            EP2: friend.id
          }
        })
        await sequelize.models.EP_EP_friend.destroy({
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
        await sequelize.models.EPAU_EP_friend_request.create(request)
      } else if (receiver.user_type == 'ENPAU') {
        request.EPId = this.id
        request.ENPAUId = receiver.id
        await sequelize.models.EP_ENPAU_friend_request.create(request)
      } else if (receiver.user_type == 'Resident') {
        request.EPId = this.id
        request.residentId = receiver.id
        await sequelize.models.resident_EP_friend_request.create(request)
      } else if (receiver.user_type == 'EP') {
        request.EP1 = this.id
        request.EP2 = receiver.id
        request.fromFirst = true
        await sequelize.models.EP_EP_friend_request.create(request)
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
  } */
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

  profile_status: {
    type: Sequelize.STRING,
    allowNull: false,
  },

  street_address:{
    type: Sequelize.STRING,
  },

  city: {
    type: Sequelize.STRING,
  },

  province: {
    type: Sequelize.STRING,
  },

  country: {
    type: Sequelize.STRING,
  },

  postal_code: {
    type: Sequelize.STRING,
  },

  createdAt: Sequelize.DATE,
  updatedAt: Sequelize.DATE,
}, { sequelize,paranoid:true, modelName: 'EP' });

