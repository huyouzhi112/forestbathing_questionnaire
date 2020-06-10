const friend_ENPAU_ENPAU = require("../sql/src/models/friends/friend_ENPAU_ENPAU")
const friend_EPAU_ENPAU = require("../sql/src/models/friends/friend_EPAU_ENPAU")
const friend_EPAU_EP = require("../sql/src/models/friends/friend_EPAU_EP")
const friend_EPAU_EPAU = require("../sql/src/models/friends/friend_EPAU_EPAU")
const friend_EPAU_resident = require("../sql/src/models/friends/friend_EPAU_resident")
const friend_EP_ENPAU = require("../sql/src/models/friends/friend_EP_ENPAU")
const friend_EP_EP = require("../sql/src/models/friends/friend_EP_EP")
const friend_resident_ENPAU = require("../sql/src/models/friends/friend_resident_ENPAU")
const friend_resident_EP = require("../sql/src/models/friends/friend_resident_EP")
const friend_resident_resident = require("../sql/src/models/friends/friend_resident_resident")


const ENPAU_ENPAU_friend_request = require("../sql/src/models/friend_requests/ENPAU_ENPAU_friend_request")
const EPAU_ENPAU_friend_request = require("../sql/src/models/friend_requests/EPAU_ENPAU_friend_request")
const EPAU_EP_friend_request = require("../sql/src/models/friend_requests/EPAU_EP_friend_request")
const EPAU_EPAU_friend_request = require("../sql/src/models/friend_requests/EPAU_EPAU_friend_request")
const EPAU_resident_friend_request = require("../sql/src/models/friend_requests/EPAU_resident_friend_request")
const EP_ENPAU_friend_request = require("../sql/src/models/friend_requests/EP_ENPAU_friend_request")
const EP_EP_friend_request = require("../sql/src/models/friend_requests/EP_EP_friend_request")
const resident_ENPAU_friend_request = require("../sql/src/models/friend_requests/resident_ENPAU_friend_request")
const resident_EP_friend_request = require("../sql/src/models/friend_requests/resident_EP_friend_request")
const resident_resident_friend_request = require("../sql/src/models/friend_requests/resident_resident_friend_request")

exports.checkAlreadyFriends = async function (user, friend) {
    try {
        let friendship
        if (user.user_type == "ENPAU" && friend.user_type == "EPAU") {
            friendship = await friend_EPAU_ENPAU.findOne({
                where: {
                    ENPAUId: user.id,
                    EPAUId: friend.id
                }
            })
        } else if (user.user_type == "ENPAU" && friend.user_type == "ENPAU") {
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


        } else if (user.user_type == "ENPAU" && friend.user_type == "EP") {
            friendship = await friend_EP_ENPAU.findOne({
                where: {
                    ENPAUId: user.id,
                    EPId: friend.id
                }
            })
        } else if (user.user_type == "ENPAU" && friend.user_type == "Resident") {
            friendship = await friend_resident_ENPAU.findOne({
                where: {
                    ENPAUId: user.id,
                    residentId: friend.id
                }
            })
        } else if (user.user_type == "EP" && friend.user_type == "EPAU") {
            friendship = await friend_EPAU_EP.findOne({
                where: {
                    EPId: user.id,
                    EPAUId: friend.id
                }
            })
        } else if (user.user_type == "EP" && friend.user_type == "ENPAU") {
            friendship = await friend_EP_ENPAU.findOne({
                where: {
                    EPId: user.id,
                    ENPAUId: friend.id
                }
            })
        } else if (user.user_type == "EP" && friend.user_type == "EP") {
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

        } else if (user.user_type == "EP" && friend.user_type == "Resident") {
            friendship = await friend_resident_EP.findOne({
                where: {
                    EPId: user.id,
                    residentId: friend.id
                }
            })
        } else if (user.user_type == "EPAU" && friend.user_type == "EPAU") {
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


        } else if (user.user_type == "EPAU" && friend.user_type == "ENPAU") {
            friendship = await friend_EPAU_ENPAU.findOne({
                where: {
                    EPAUId: user.id,
                    ENPAUId: friend.id
                }
            })
        } else if (user.user_type == "EPAU" && friend.user_type == "EP") {
            friendship = await friend_EPAU_EP.findOne({
                where: {
                    EPAUId: user.id,
                    EPId: friend.id
                }
            })
        } else if (user.user_type == "EPAU" && friend.user_type == "Resident") {
            friendship = await friend_EPAU_resident.findOne({
                where: {
                    EPAUId: user.id,
                    residentId: friend.id
                }
            })
        } else if (user.user_type == "Resident" && friend.user_type == "EPAU") {
            friendship = await friend_EPAU_resident.findOne({
                where: {
                    residentId: user.id,
                    EPAUId: friend.id
                }
            })
        } else if (user.user_type == "Resident" && friend.user_type == "ENPAU") {
            friendship = await friend_resident_ENPAU.findOne({
                where: {
                    residentId: user.id,
                    ENPAUId: friend.id
                }
            })
        } else if (user.user_type == "Resident" && friend.user_type == "EP") {
            friendship = await friend_resident_EP.findOne({
                where: {
                    residentId: user.id,
                    EPId: friend.id
                }
            })
        } else if (user.user_type == "Resident" && friend.user_type == "Resident") {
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
        if (requestor.user_type == "ENPAU" && acceptor.user_type == "EPAU") {
            friendRequests = await EPAU_ENPAU_friend_request.findAll({
                where: {
                    ENPAUId: requestor.id,
                    EPAUId: acceptor.id
                }
            })
        } else if (requestor.user_type == "ENPAU" && acceptor.user_type == "ENPAU") {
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
        } else if (requestor.user_type == "ENPAU" && acceptor.user_type == "EP") {
            friendRequests = await EP_ENPAU_friend_request.findAll({
                where: {
                    ENPAUId: requestor.id,
                    EPId: acceptor.id
                }
            })
        } else if (requestor.user_type == "ENPAU" && acceptor.user_type == "Resident") {
            friendRequests = await resident_ENPAU_friend_request.findAll({
                where: {
                    ENPAUId: requestor.id,
                    residentId: acceptor.id
                }
            })
        } else if (requestor.user_type == "EP" && acceptor.user_type == "EPAU") {
            friendRequests = await EPAU_EP_friend_request.findAll({
                where: {
                    EPId: requestor.id,
                    EPAUId: acceptor.id
                }
            })
        } else if (requestor.user_type == "EP" && acceptor.user_type == "ENPAU") {
            friendRequests = await EP_ENPAU_friend_request.findAll({
                where: {
                    EPId: requestor.id,
                    ENPAUId: acceptor.id
                }
            })
        } else if (requestor.user_type == "EP" && acceptor.user_type == "EP") {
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

        } else if (requestor.user_type == "EP" && acceptor.user_type == "Resident") {
            friendRequests = await resident_EP_friend_request.findAll({
                where: {
                    EPId: requestor.id,
                    residentId: acceptor.id
                }
            })
        } else if (requestor.user_type == "EPAU" && acceptor.user_type == "EPAU") {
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

        } else if (requestor.user_type == "EPAU" && acceptor.user_type == "ENPAU") {
            friendRequests = await EPAU_ENPAU_friend_request.findAll({
                where: {
                    EPAUId: requestor.id,
                    ENPAUId: acceptor.id
                }
            })
        } else if (requestor.user_type == "EPAU" && acceptor.user_type == "EP") {
            friendRequests = await EPAU_EP_friend_request.findAll({
                where: {
                    EPAUId: requestor.id,
                    EPId: acceptor.id
                }
            })
        } else if (requestor.user_type == "EPAU" && acceptor.user_type == "Resident") {
            friendRequests = await EPAU_resident_friend_request.findAll({
                where: {
                    EPAUId: requestor.id,
                    residentId: acceptor.id
                }
            })
        } else if (requestor.user_type == "Resident" && acceptor.user_type == "EPAU") {
            friendRequests = await EPAU_resident_friend_request.findAll({
                where: {
                    residentId: requestor.id,
                    EPAUId: acceptor.id
                }
            })
        } else if (requestor.user_type == "Resident" && acceptor.user_type == "ENPAU") {
            friendRequests = await resident_ENPAU_friend_request.findAll({
                where: {
                    residentId: requestor.id,
                    ENPAUId: acceptor.id
                }
            })
        } else if (requestor.user_type == "Resident" && acceptor.user_type == "EP") {
            friendRequests = await resident_EP_friend_request.findAll({
                where: {
                    residentId: requestor.id,
                    EPId: acceptor.id
                }
            })
        } else if (requestor.user_type == "Resident" && acceptor.user_type == "Resident") {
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