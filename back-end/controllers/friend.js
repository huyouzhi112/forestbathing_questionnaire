const sequelize = require("../sql/database/connection")
// users
const EPAU = require("../sql/src/models/external_paying_autonomous_user")
const ENPAU = require("../sql/src/models/external_non_paying_autonomous_user")
const EP = require("../sql/src/models/external_player")
const Resident = require("../sql/src/models/long_term_care_models/resident")

// friends list
const ENPAU_ENPAU_friend = require("../sql/src/models/friends/ENPAU_ENPAU_friend")
const ENPAU_EPAU_friend = require("../sql/src/models/friends/ENPAU_EPAU_friend")
const ENPAU_EP_friend = require("../sql/src/models/friends/ENPAU_EP_friend")
const ENPAU_resident_friend = require("../sql/src/models/friends/ENPAU_resident_friend")

const EPAU_ENPAU_friend = require("../sql/src/models/friends/EPAU_ENPAU_friend")
const EPAU_EP_friend = require("../sql/src/models/friends/EPAU_EP_friend")
const EPAU_EPAU_friend = require("../sql/src/models/friends/EPAU_EPAU_friend")
const EPAU_resident_friend = require("../sql/src/models/friends/EPAU_resident_friend")

const EP_ENPAU_friend = require("../sql/src/models/friends/EP_ENPAU_friend")
const EP_EPAU_friend = require("../sql/src/models/friends/EP_EPAU_friend")
const EP_resident_friend = require("../sql/src/models/friends/EP_resident_friend")
const EP_EP_friend = require("../sql/src/models/friends/EP_EP_friend")

const resident_ENPAU_friend = require("../sql/src/models/friends/resident_ENPAU_friend")
const resident_EP_friend = require("../sql/src/models/friends/resident_EP_friend")
const resident_resident_friend = require("../sql/src/models/friends/resident_resident_friend")
const resident_EPAU_friend = require("../sql/src/models/friends/resident_EPAU_friend")

//friend request 
const ENPAU_ENPAU_friend_request = require("../sql/src/models/friend_requests/ENPAU_ENPAU_friend_request")
const ENPAU_EPAU_friend_request = require("../sql/src/models/friend_requests/ENPAU_EPAU_friend_request")
const ENPAU_EP_friend_request = require("../sql/src/models/friend_requests/ENPAU_EP_friend_request")
const ENPAU_resident_friend_request = require("../sql/src/models/friend_requests/ENPAU_resident_friend_request")

const EPAU_ENPAU_friend_request = require("../sql/src/models/friend_requests/EPAU_ENPAU_friend_request")
const EPAU_EP_friend_request = require("../sql/src/models/friend_requests/EPAU_EP_friend_request")
const EPAU_EPAU_friend_request = require("../sql/src/models/friend_requests/EPAU_EPAU_friend_request")
const EPAU_resident_friend_request = require("../sql/src/models/friend_requests/EPAU_resident_friend_request")

const EP_ENPAU_friend_request = require("../sql/src/models/friend_requests/EP_ENPAU_friend_request")
const EP_EP_friend_request = require("../sql/src/models/friend_requests/EP_EP_friend_request")
const EP_EPAU_friend_request = require("../sql/src/models/friend_requests/EP_EPAU_friend_request")
const EP_resident_friend_request = require("../sql/src/models/friend_requests/EP_resident_friend_request")

const resident_ENPAU_friend_request = require("../sql/src/models/friend_requests/resident_ENPAU_friend_request")
const resident_EP_friend_request = require("../sql/src/models/friend_requests/resident_EP_friend_request")
const resident_EPAU_friend_request = require("../sql/src/models/friend_requests/resident_EPAU_friend_request")
const resident_resident_friend_request = require("../sql/src/models/friend_requests/resident_resident_friend_request")

const NotificationSQL = require('../sql/src/models/notification');
const global = require('../controllers/globals');

exports.checkAlreadyFriends = async function (user, friend) {
    try {
        let friendship
        if (user.user_type == global.ENPAU && friend.user_type == global.EPAU) {
            friendship = await friend_EPAU_ENPAU.findOne({
                where: {
                    ENPAUId: user.id,
                    EPAUId: friend.id
                }
            })
        } else if (user.user_type == global.ENPAU && friend.user_type == global.ENPAU) {
            friendship = await friend_ENPAU_ENPAU.findOne({
                where: {
                    ENPAU1: user.id,
                    ENPAU2: friend.id
                }
            })

            if (!friendship) {
                friendship = await friend_ENPAU_ENPAU.findOne({
                    where: {
                        ENPAU2: user.id,
                        ENPAU1: friend.id
                    }
                })
            }


        } else if (user.user_type == global.ENPAU && friend.user_type == global.EP) {
            friendship = await friend_EP_ENPAU.findOne({
                where: {
                    ENPAUId: user.id,
                    EPId: friend.id
                }
            })
        } else if (user.user_type == global.ENPAU && friend.user_type == global.resident) {
            friendship = await friend_resident_ENPAU.findOne({
                where: {
                    ENPAUId: user.id,
                    residentId: friend.id
                }
            })
        } else if (user.user_type == global.EP && friend.user_type == global.EPAU) {
            friendship = await friend_EPAU_EP.findOne({
                where: {
                    EPId: user.id,
                    EPAUId: friend.id
                }
            })
        } else if (user.user_type == global.EP && friend.user_type == global.ENPAU) {
            friendship = await friend_EP_ENPAU.findOne({
                where: {
                    EPId: user.id,
                    ENPAUId: friend.id
                }
            })
        } else if (user.user_type == global.EP && friend.user_type == global.EP) {
            friendship = await friend_EP_EP.findOne({
                where: {
                    EP1: user.id,
                    EP2: friend.id
                }
            })

            if (!friendship) {
                friendship = await friend_EP_EP.findOne({
                    where: {
                        EP2: user.id,
                        EP1: friend.id
                    }
                })
            }

        } else if (user.user_type == global.EP && friend.user_type == global.resident) {
            friendship = await friend_resident_EP.findOne({
                where: {
                    EPId: user.id,
                    residentId: friend.id
                }
            })
        } else if (user.user_type == global.EPAU && friend.user_type == global.EPAU) {
            friendship = await friend_EPAU_EPAU.findOne({
                where: {
                    EPAU1: user.id,
                    EPAU2: friend.id
                }
            })

            if (!friendship) {
                friendship = await friend_EPAU_EPAU.findOne({
                    where: {
                        EPAU2: user.id,
                        EPAU1: friend.id
                    }
                })
            }


        } else if (user.user_type == global.EPAU && friend.user_type == global.ENPAU) {
            friendship = await friend_EPAU_ENPAU.findOne({
                where: {
                    EPAUId: user.id,
                    ENPAUId: friend.id
                }
            })
        } else if (user.user_type == global.EPAU && friend.user_type == global.EP) {
            friendship = await friend_EPAU_EP.findOne({
                where: {
                    EPAUId: user.id,
                    EPId: friend.id
                }
            })
        } else if (user.user_type == global.EPAU && friend.user_type == global.resident) {
            friendship = await friend_EPAU_resident.findOne({
                where: {
                    EPAUId: user.id,
                    residentId: friend.id
                }
            })
        } else if (user.user_type == global.resident && friend.user_type == global.EPAU) {
            friendship = await friend_EPAU_resident.findOne({
                where: {
                    residentId: user.id,
                    EPAUId: friend.id
                }
            })
        } else if (user.user_type == global.resident && friend.user_type == global.ENPAU) {
            friendship = await friend_resident_ENPAU.findOne({
                where: {
                    residentId: user.id,
                    ENPAUId: friend.id
                }
            })
        } else if (user.user_type == global.resident && friend.user_type == global.EP) {
            friendship = await friend_resident_EP.findOne({
                where: {
                    residentId: user.id,
                    EPId: friend.id
                }
            })
        } else if (user.user_type == global.resident && friend.user_type == global.resident) {
            friendship = await friend_resident_resident.findOne({
                where: {
                    resident1: user.id,
                    resident2: friend.id
                }
            })

            if (!friendship) {
                friendship = await friend_resident_resident.findOne({
                    where: {
                        resident2: user.id,
                        resident1: friend.id
                    }
                })
            }


        } else {
            throw Error("Invalid user types")
        }

        if (!friendship) {
            return false
        }
        return true
    }
    catch (e) {
        console.log(e)
        throw e
    }
}

exports.checkFriendRequestExists = async function (requestor, acceptor) {
    try {
        let friendRequests
        if (requestor.user_type == global.ENPAU && acceptor.user_type == global.EPAU) {
            friendRequests = await EPAU_ENPAU_friend_request.findAll({
                where: {
                    ENPAUId: requestor.id,
                    EPAUId: acceptor.id
                }
            })
        } else if (requestor.user_type == global.ENPAU && acceptor.user_type == global.ENPAU) {
            friendRequests = await ENPAU_ENPAU_friend_request.findAll({
                where: {
                    ENPAU1: requestor.id,
                    ENPAU2: acceptor.id
                }
            })
            friendRequests2 = await ENPAU_ENPAU_friend_request.findAll({
                where: {
                    ENPAU2: requestor.id,
                    ENPAU1: acceptor.id
                }
            })
            if (!friendRequests) {
                friendRequests = []
            }
            if (!friendRequests2) {
                friendRequests2 = []
            }
            friendRequests = friendRequests.concat(friendRequests2)
        } else if (requestor.user_type == global.ENPAU && acceptor.user_type == global.EP) {
            friendRequests = await EP_ENPAU_friend_request.findAll({
                where: {
                    ENPAUId: requestor.id,
                    EPId: acceptor.id
                }
            })
        } else if (requestor.user_type == global.ENPAU && acceptor.user_type == global.resident) {
            friendRequests = await resident_ENPAU_friend_request.findAll({
                where: {
                    ENPAUId: requestor.id,
                    residentId: acceptor.id
                }
            })
        } else if (requestor.user_type == global.EP && acceptor.user_type == global.EPAU) {
            friendRequests = await EPAU_EP_friend_request.findAll({
                where: {
                    EPId: requestor.id,
                    EPAUId: acceptor.id
                }
            })
        } else if (requestor.user_type == global.EP && acceptor.user_type == global.ENPAU) {
            friendRequests = await EP_ENPAU_friend_request.findAll({
                where: {
                    EPId: requestor.id,
                    ENPAUId: acceptor.id
                }
            })
        } else if (requestor.user_type == global.EP && acceptor.user_type == global.EP) {
            friendRequests = await EP_EP_friend_request.findAll({
                where: {
                    EP1: requestor.id,
                    EP2: acceptor.id
                }
            })
            friendRequests2 = await EP_EP_friend_request.findAll({
                where: {
                    EP2: requestor.id,
                    EP1: acceptor.id
                }
            })
            if (!friendRequests) {
                friendRequests = []
            }
            if (!friendRequests2) {
                friendRequests2 = []
            }
            friendRequests = friendRequests.concat(friendRequests2)

        } else if (requestor.user_type == global.EP && acceptor.user_type == global.resident) {
            friendRequests = await resident_EP_friend_request.findAll({
                where: {
                    EPId: requestor.id,
                    residentId: acceptor.id
                }
            })
        } else if (requestor.user_type == global.EPAU && acceptor.user_type == global.EPAU) {
            friendRequests = await EPAU_EPAU_friend_request.findAll({
                where: {
                    EPAU1: requestor.id,
                    EPAU2: acceptor.id
                }
            })
            friendRequests2 = await EPAU_EPAU_friend_request.findAll({
                where: {
                    EPAU2: requestor.id,
                    EPAU1: acceptor.id
                }
            })
            if (!friendRequests) {
                friendRequests = []
            }
            if (!friendRequests2) {
                friendRequests2 = []
            }
            friendRequests = friendRequests.concat(friendRequests2)

        } else if (requestor.user_type == global.EPAU && acceptor.user_type == global.ENPAU) {
            friendRequests = await EPAU_ENPAU_friend_request.findAll({
                where: {
                    EPAUId: requestor.id,
                    ENPAUId: acceptor.id
                }
            })
        } else if (requestor.user_type == global.EPAU && acceptor.user_type == global.EP) {
            friendRequests = await EPAU_EP_friend_request.findAll({
                where: {
                    EPAUId: requestor.id,
                    EPId: acceptor.id
                }
            })
        } else if (requestor.user_type == global.EPAU && acceptor.user_type == global.resident) {
            friendRequests = await EPAU_resident_friend_request.findAll({
                where: {
                    EPAUId: requestor.id,
                    residentId: acceptor.id
                }
            })
        } else if (requestor.user_type == global.resident && acceptor.user_type == global.EPAU) {
            friendRequests = await EPAU_resident_friend_request.findAll({
                where: {
                    residentId: requestor.id,
                    EPAUId: acceptor.id
                }
            })
        } else if (requestor.user_type == global.resident && acceptor.user_type == global.ENPAU) {
            friendRequests = await resident_ENPAU_friend_request.findAll({
                where: {
                    residentId: requestor.id,
                    ENPAUId: acceptor.id
                }
            })
        } else if (requestor.user_type == global.resident && acceptor.user_type == global.EP) {
            friendRequests = await resident_EP_friend_request.findAll({
                where: {
                    residentId: requestor.id,
                    EPId: acceptor.id
                }
            })
        } else if (requestor.user_type == global.resident && acceptor.user_type == global.resident) {
            friendRequests = await resident_resident_friend_request.findAll({
                where: {
                    resident1: requestor.id,
                    resident2: acceptor.id
                }
            })
            friendRequests2 = await resident_resident_friend_request.findAll({
                where: {
                    resident2: requestor.id,
                    resident1: acceptor.id
                }
            })
            if (!friendRequests) {
                friendRequests = []
            }
            if (!friendRequests2) {
                friendRequests2 = []
            }
            friendRequests = friendRequests.concat(friendRequests2)

        } else {
            throw Error("Invalid user types")
        }

        if (!friendRequests) {
            return []
        }
        return friendRequests
    }
    catch (e) {
        console.log(e)
        throw e
    }
}

function checkCorrectType(type) { 
    if (type === global.EPAU) {

    } else if (type === global.ENPAU) {

    } else if (type === global.EP) {

    } else if (type === global.resident) {

    } else {
        throw Error("Invalid User Type");
    }
}
addFriendFunction = async function (user, friend) {
    try {

        let userType = user.user_type
        let friendType = friend.user_type
        checkCorrectType(userType)
        checkCorrectType(friendType)
        // check if already are friends
        const areFriends = await sequelize.models[`${userType}_${friendType}_friend`].findOne({
            where: {
                userId: user.id,
                friendId: friend.id
            }
        })
        if (areFriends) {
            throw Error("Already Friends")
        }
        await sequelize.models[`${userType}_${friendType}_friend`].create({
            userId: user.id,
            friendId: friend.id
        })
        await sequelize.models[`${friendType}_${userType}_friend`].create({
            userId: friend.id,
            friendId: user.id
        })

    }
    catch (e) {
        throw e
    }
}
exports.addFriend = addFriendFunction
exports.removeFriend = async function (user, friend) {
    try {

        let userType = user.user_type
        let friendType = friend.user_type
        checkCorrectType(userType)
        checkCorrectType(friendType)
        // check if  are friends
        const areFriends = await sequelize.models[`${userType}_${friendType}_friend`].findOne({
            where: {
                userId: user.id,
                friendId: friend.id
            }
        })
        if (!areFriends) {
            throw Error("Not Friends")
        }
        await sequelize.models[`${userType}_${friendType}_friend`].destroy({
            where: {
                userId: user.id,
                friendId: friend.id
            }
        })
        await sequelize.models[`${friendType}_${userType}_friend`].destroy({
            where: {
                userId: friend.id,
                friendId: user.id
            }
        })

    }
    catch (e) {
        throw e
    }
}
exports.sendFriendRequestTo = async function (requestor, receiver) {
    try {
        let requestorType = requestor.user_type
        let receiverType = receiver.user_type
        checkCorrectType(requestorType)
        checkCorrectType(receiverType)
        // Check if there is a request already sent to you
        const request1 = await sequelize.models[`${requestorType}_${receiverType}_friend_request`].findOne({
            where: {
                requestorId: requestor.id,
                receiverId: receiver.id,
                status: "Pending"
            }
        })
        // Check if you already sent a friend request
        const request2 = await sequelize.models[`${receiverType}_${requestorType}_friend_request`].findOne({
            where: {
                requestorId: receiver.id,
                receiverId: requestor.id,
                status: "Pending"
            }
        })
        if (request1 || request2) {
            throw Error("Friend request already exists between users")
        }
        // check if already are friends
        const areFriends = await sequelize.models[`${receiverType}_${requestorType}_friend`].findOne({
            where: {
                userId: receiver.id,
                friendId: requestor.id
            }
        })
        if (areFriends) {
            throw Error("Already Friends")
        }

        const request = {
            status: "Pending",
            requestorId: requestor.id,
            receiverId: receiver.id,
            requestorType: requestorType,
            receiverType: receiverType,
        }
        await sequelize.models[`${requestorType}_${receiverType}_friend_request`].create(request);

        //create a notification to go with the request
        await NotificationSQL.create({
            userType: receiverType,
            userId: receiver.id,

            hasLinkedRequest: true,    
            requestType: 'friend',          
            
            senderType: requestorType,           //friend request notifs: who the request is from
            senderId: requestor.id,
            [requestorType+"_sender"]:requestor.id,
            [receiverType+"_receiver"]:receiver.id,
            hadBeenRead: 0,
        })

    }
    catch (e) {
        throw e
    }
}
exports.respondToAFriendRequest = async function (receiver, requestor, accepted) {
    try {
        let requestorType = requestor.user_type
        let receiverType = receiver.user_type
        checkCorrectType(requestorType)
        checkCorrectType(receiverType)
        const request = await sequelize.models[`${requestorType}_${receiverType}_friend_request`].findOne({
            where: {
                requestorId: requestor.id,
                receiverId: receiver.id,
                status: "Pending"
            }
        })
        if (!request) {
            throw Error(`There's no friend request sent from  ${requestor.id} to ${receiver.id}`)
        }
        //delete corresponding notification------------------------------------------------------------
        const notif = await NotificationSQL.findOne({
            where: {
                userType: receiverType,
                userId: receiver.id,
                hasLinkedRequest: true,
                senderType: requestorType,
                senderId: requestor.id,
                // hasBeenRead: false,
            }
        });
        if(!notif){
            throw Error('The notification corresponding to this request was not found.');
        }
        await notif.destroy();
        //---------------------------------------------------------------------------------------------

        if (accepted) {
            request.status = "Accepted"
            await request.save()
        } else {
            request.status = "Rejected"
            await request.save()
            return
        }
        // Make a new friend now
        await addFriendFunction(requestor, receiver)
    } catch (e) {
        throw e
    }
}

exports.revokeRequestSentTo = async function (receiver, requestor) {
    try {
        let requestorType = requestor.user_type
        let receiverType = receiver.user_type
        checkCorrectType(requestorType)
        checkCorrectType(receiverType)
        const request = await sequelize.models[`${requestorType}_${receiverType}_friend_request`].findOne({
            where: {
                requestorId: requestor.id,
                receiverId: receiver.id,
                status: "Pending"
            }
        })

        if (!request) {
            throw Error(`There's no friend request sent from  ${requestor.id} to ${receiver.id}`)
        }
        request.status = 'Revoked Request'
        await request.save()
    } catch (e) {
        throw e
    }
}


exports.getAllFriends = async function (user) {
    try {
        let userType = user.user_type
        if(userType === global.resident){ userType = global.resident;}
        checkCorrectType(userType)
        let allFriends = []
        // const epaufriend = await user[`get${user.user_type}_EPAU_friends`]({ include: ['friend'] })
        // const enpaufriend = await user[`get${user.user_type}_ENPAU_friends`]({ include: ['friend'] })
        // const epfriend = await user[`get${user.user_type}_EP_friends`]({ include: ['friend'] })
        // const residentfriend = await user[`get${user.user_type}_resident_friends`]({ include: ['friend'] })
        const epaufriend = await sequelize.models[`${userType}_EPAU_friend`].findAll({ where:{userId:user.id}, include: ['friend'] })
        const enpaufriend = await sequelize.models[`${userType}_ENPAU_friend`].findAll({ where:{userId:user.id}, include: ['friend'] })
        const epfriend = await sequelize.models[`${userType}_EP_friend`].findAll({ where:{userId:user.id}, include: ['friend'] })
        const residentfriend = await sequelize.models[`${userType}_resident_friend`].findAll({ where:{userId:user.id},  include: ['friend'] })
        allFriends = allFriends.concat(epaufriend)
        allFriends = allFriends.concat(enpaufriend)
        allFriends = allFriends.concat(epfriend)
        allFriends = allFriends.concat(residentfriend)


        return allFriends
    } catch (e) {
        throw e
    }
/*    try {
        let userType = user.user_type
        if(userType === global.resident){ userType = global.resident;}
        checkCorrectType(userType)
        let allFriends = []
        // const epaufriend = await user[`get${user.user_type}_EPAU_friends`]({ include: ['friend'] })
        // const enpaufriend = await user[`get${user.user_type}_ENPAU_friends`]({ include: ['friend'] })
        // const epfriend = await user[`get${user.user_type}_EP_friends`]({ include: ['friend'] })
        // const residentfriend = await user[`get${user.user_type}_resident_friends`]({ include: ['friend'] })
        allFriends.push(sequelize.models[`${userType}_EPAU_friend`].findAll({ where:{userId:user.id}, include: ['friend'] }))
        allFriends.push(sequelize.models[`${userType}_ENPAU_friend`].findAll({ where:{userId:user.id}, include: ['friend'] }))
        allFriends.push(sequelize.models[`${userType}_EP_friend`].findAll({ where:{userId:user.id}, include: ['friend'] }))
        allFriends.push(sequelize.models[`${userType}_resident_friend`].findAll({ where:{userId:user.id},  include: ['friend'] }))
        
        let res = await Promise.all(allFriends)

        return res
    } catch (e) {
        throw e
    }
 */
}
exports.getAllRequestsSentByUser = async function (user) {
    try {
        let userType = user.user_type
        if(userType === global.resident){ userType = global.resident;}
        checkCorrectType(userType)
        let allRequests = []
        // requests sent by user
        // const epaurequests = await user[`get${userType}_EPAU_friend_requests`]({ where:{requestorId:user.id},include: ['receiver'] })
        // const enpaurequests = await user[`get${userType}_ENPAU_friend_requests`]({  where:{requestorId:user.id}, include: ['receiver'] })
        // const eprequests = await user[`get${userType}_EP_friend_requests`]({ where:{requestorId:user.id},include: ['receiver'] })
        // const residentrequests = await user[`get${userType}_resident_friend_requests`]({ where:{requestorId:user.id},include: ['receiver'] })
        const epaurequests = await sequelize.models[`${userType}_EPAU_friend_request`].findAll({ where:{requestorId:user.id},include: ['receiver'] })
        const enpaurequests = await sequelize.models[`${userType}_ENPAU_friend_request`].findAll({  where:{requestorId:user.id}, include: ['receiver'] })
        const eprequests = await sequelize.models[`${userType}_EP_friend_request`].findAll({ where:{requestorId:user.id},include: ['receiver'] })
        const residentrequests = await sequelize.models[`${userType}_resident_friend_request`].findAll({ where:{requestorId:user.id},include: ['receiver'] })

        allRequests = allRequests.concat(epaurequests)
        allRequests = allRequests.concat(enpaurequests)
        allRequests = allRequests.concat(eprequests)
        allRequests = allRequests.concat(residentrequests)

        return allRequests
    }
    catch (e) {
        throw e
    }
}
exports.getAllRequestsSentToUser = async function (user) {
    try {
        let userType = user.user_type
        if(userType === global.resident){ userType = global.resident;}
        checkCorrectType(userType)
        let allRequests = []
        // requests sent by user
        const epaurequests = await sequelize.models[`EPAU_${userType}_friend_request`].findAll({where:{receiverId:user.id}, include: ['requestor'] })
        const enpaurequests = await sequelize.models[`ENPAU_${userType}_friend_request`].findAll({ where:{receiverId:user.id},include: ['requestor'] })
        const eprequests = await sequelize.models[`EP_${userType}_friend_request`].findAll({ where:{receiverId:user.id},include: ['requestor'] })
        const residentrequests = await sequelize.models[`resident_${userType}_friend_request`].findAll({ where:{receiverId:user.id},include: ['requestor'] })
        allRequests = allRequests.concat(epaurequests)
        allRequests = allRequests.concat(enpaurequests)
        allRequests = allRequests.concat(eprequests)
        allRequests = allRequests.concat(residentrequests)

        return allRequests
    }
    catch (e) {
        throw e
    }
}