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