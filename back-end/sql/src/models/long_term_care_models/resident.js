"use strict";

const { Sequelize, Model,Op } = require('sequelize');
const sequelize = require('../../../database/connection');
const friendController = require('../../../../controllers/friend')
const uppercaseFirst = str => `${str[0].toUpperCase()}${str.substr(1)}`;

class Resident extends Model {

/*   async getAllFriends() {
    const enpaufriends = await this.getENPAU_friends()
    const epfriends = await this.getEP_friends()
    let epaufriends = await this.getEPAU_friends()
    let resident1friends = await this.getResident1_friends()
    let resident2friends = await this.getResident2_friends()
    epaufriends = epaufriends.concat(enpaufriends)
    epaufriends = epaufriends.concat(resident1friends)
    epaufriends = epaufriends.concat(resident2friends)
    epaufriends = epaufriends.concat(epfriends)
    return epaufriends
  }
  async getAllRequests() {
    const enpaurequests = await this.getResident_ENPAU_friend_requests({ include: [{ model: sequelize.models.ENPAU },{model: sequelize.models.resident }] })
    const epaurequests = await this.getEPAU_resident_friend_requests({ include: [{ model: sequelize.models.EPAU },{model: sequelize.models.resident }] })
    let eprequests = await this.getResident_EP_friend_requests({ include: [{ model: sequelize.models.EP },{model: sequelize.models.resident }] })
    const residentrequests =await sequelize.models.resident_resident_friend_request.findAll({where:{
      [Op.or]:[{resident1:this.id},{resident2:this.id}]
    },
     include: ['Resident1_FR','Resident2_FR']
    })
    eprequests = eprequests.concat(residentrequests)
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
        await sequelize.models.EPAU_resident_friend.create({
          residentId: this.id,
          EPAUId: friend.id
        })

      } else if (friend.user_type == 'ENPAU') {

        await this.addENPAU_friends(friend)

      } else if (friend.user_type == 'Resident') {
        await sequelize.models.resident_resident_friend.create({
          resident1: this.id,
          resident2: friend.id
        })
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
        await sequelize.models.EPAU_resident_friend.destroy({
          where: {
            residentId: this.id,
            EPAUId: friend.id
          }
        })
      } else if (friend.user_type == 'ENPAU') {

        await this.removeENPAU_friends(friend)

      } else if (friend.user_type == 'Resident') {
        await sequelize.models.resident_resident_friend.destroy({
          where: {
            resident1: this.id,
            resident2: friend.id
          }
        })
        await sequelize.models.resident_resident_friend.destroy({
          where: {
            resident2: this.id,
            resident1: friend.id
          }
        })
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
        request.residentId = this.id
        request.EPAUId = receiver.id
        await sequelize.models.EPAU_resident_friend_request.create(request)
      } else if (receiver.user_type == 'ENPAU') {
        request.residentId = this.id
        request.ENPAUId = receiver.id
        await sequelize.models.resident_ENPAU_friend_request.create(request)
      } else if (receiver.user_type == 'Resident') {
        request.resident1 = this.id
        request.resident2 = receiver.id
        request.fromFirst = true
        await sequelize.models.resident_resident_friend_request.create(request)
      } else if (receiver.user_type == 'EP') {
        request.residentId = this.id
        request.EPId = receiver.id
        await sequelize.models.resident_EP_friend_request.create(request)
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
  async revokeRequestSentTo(receiver) {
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
const ResidentModel = Resident.init({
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
  // canAccessData: Sequelize.BOOLEAN,
  // salt: {
  //   type: Sequelize.STRING,
  //   allowNull: false
  // },
  // saltedHash: {
  //   type: Sequelize.STRING,
  //   allowNull: false
  // },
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
    // allowNull: false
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
    // unique: true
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
    allowNull: false,
    defaultValue:"resident"
  },
  profile_status: Sequelize.STRING, //
  profilePicture: {
    type: Sequelize.UUID,
    references: {
        model: 'photos',
        key: 'id'
    }
},
}, { sequelize, paranoid:true,modelName: 'resident' });
module.exports = ResidentModel