"use strict"
const sequelize = require('../sql/database/connection')
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const SystemSQL = require('../sql/src/models/long_term_care_models/system')
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user')
const ENPAUSQL = require('../sql/src/models/external_non_paying_autonomous_user')
const EPSQL = require('../sql/src/models/external_player')


const photoSQL = require("../sql/src/models/media/photo")
const videoSQL = require("../sql/src/models/media/video")
const photo_tag_relationSQL = require("../sql/src/models/media/photo_tag_relation")
const tagSQL = require("../sql/src/models/media/tag")
const video_tag_relationSQL = require("../sql/src/models/media/video_tag_relation")
const send_video_relationSQL = require("../sql/src/models/media/send_video_relation")
const send_photo_relationSQL = require("../sql/src/models/media/send_photo_relation")

const fs = require('fs');
const util = require('util');
const readfile = util.promisify(fs.readFile);


exports.uploadPhoto = async function (user, mediaDetails, file) {
    try {
        const photo = await photoSQL.create({
            userId: user.id,
            userType: user.user_type,
            source: "/images/" + file.filename,
            mediaLat: mediaDetails.mediaLat,
            mediaLon: mediaDetails.mediaLon,
            description: mediaDetails.description,
            dateTaken: mediaDetails.dateTaken,
            title: mediaDetails.title,
            mimetype:file.mimetype,
            privacy: mediaDetails.privacy || "Private"

        })
        // Tag media, if the tag doesn't exist, create the tag first 
        return photo
    } catch (e) {
        throw e
    }

}
exports.uploadVideo = async function (user, mediaDetails, file) {
    try {
        const video = await videoSQL.create({
            userId: user.id,
            userType: user.user_type,
            source: "/videos/" + file.filename,
            mediaLat: mediaDetails.mediaLat,
            mediaLon: mediaDetails.mediaLon,
            description: mediaDetails.description,
            dateTaken: mediaDetails.dateTaken,
            title: mediaDetails.title,
            mimetype:file.mimetype,
            privacy: mediaDetails.privacy|| "Private"
        })

        return video
    } catch (e) {
        throw e
    }

}
exports.attachTagToPhoto = async function (mediaId, tag_name, user) {
    try {
        const newRelationship = await attachTagToMedia(tag_name, mediaId, user, photoSQL, photo_tag_relationSQL)
        return newRelationship
    } catch (e) {
        throw e
    }
}
exports.updateProfilePicture = async function (user, mediaId){
    try{
        const photo = await photoSQL.findByPk(mediaId)
        if (!photo) {
            throw Error("Unable to fetch photoId: " + mediaId)
        }
        user.profilePicture = photo.id
        await user.save()
        return user
    }catch(e){
        throw e
    }
}
exports.attachTagToVideo = async function (mediaId, tag_name, user) {
    try {
        const newRelationship = await attachTagToMedia(tag_name, mediaId, user, videoSQL, video_tag_relationSQL)
        return newRelationship
    } catch (e) {
        throw e
    }
}
async function attachTagToMedia(tag_name, mediaId, user, mediaSQL, media_tag_relation) {
    try {
        const media = await mediaSQL.findByPk(mediaId)
        if (!media) {
            throw Error("Unable to fetch mediaId: " + mediaId)
        }
        if (media.userId != user.id) {
            throw Error("Unauthorized")
        }
        // check if tag exists, if not create one
        let tag = await tagSQL.findOne({
            where: {
                tag_name: tag_name
            }
        })
        if (!tag) {
            tag = await tagSQL.create({
                tag_name: tag_name
            })
        }

        let existingTag = await media_tag_relation.findOne({
            where: {
                tagId: tag.id,
                mediaId: media.id
            }
        })
        if (existingTag) {
            console.log(existingTag)
            throw Error("This media has already been tagged with tagID: " + tag.id)
        }
        const relation = await media_tag_relation.create({
            tagId: tag.id,
            mediaId: media.id
        })
        return relation
    } catch (e) {
        throw e
    }

}
// exports.deletePhoto = async function (user,)
exports.sendPhotoToFriend = async function (user, friend, photoId) {
    try {
        const newPhotoRelation = await sendMediaToFriend(user, friend, photoId, photoSQL, send_photo_relationSQL)
        return newPhotoRelation
    } catch (e) {
        throw e
    }
}
exports.sendVideoToFriend = async function (user, friend, videoId) {
    try {
        const newVideoRelation = await sendMediaToFriend(user, friend, videoId, videoSQL, send_video_relationSQL)
        return newVideoRelation
    } catch (e) {
        throw e
    }
}
function checkCorrectType(type) { console.log(type);
    if (type === 'EPAU') {

    } else if (type === 'ENPAU') {

    } else if (type === 'EP') {

    } else if (type === 'resident') {

    } else {
        throw Error("Invalid User Type");
    }
}
async function sendMediaToFriend(user, friend, mediaId, MediaSQL, send_media_relation_param) {

    try {
        const media = await MediaSQL.findByPk(mediaId)
        if (!media) {
            console.log(mediaId)
            throw Error("Unable to fetch mediaId: " + mediaId)
        }
        if (media.userId != user.id) {
            throw Error("This Media doesn't belong to userID: " + user.id)
        }
        let userType = user.user_type
        let friendType = friend.user_type
        checkCorrectType(userType)
        checkCorrectType(friendType)
        // check if are friends
        const areFriends = await sequelize.models[`${userType}_${friendType}_friend`].findOne({
            where: {
                userId: user.id,
                friendId: friend.id
            }
        })
        if (!areFriends) {
            throw Error("Not Friends")
        }
        const alreadyExistingRelation = await send_media_relation_param.findOne({where:{
            receiverId: friend.id,
            receiverType: friendType,
            mediaId: media.id
        }})
        if(alreadyExistingRelation){
            throw Error(`MediaID: ${media.id} has already been sent from users ${user.id} to ${friend.id}`)
        }
        const relation = await send_media_relation_param.create({
            receiverId: friend.id,
            receiverType: friendType,
            mediaId: media.id
        })
        return relation
    } catch (e) {
        throw e
    }
}
exports.sendPhotoToFamilyGroup = async function (user, familyGroup, photoId) {
    try {
        const newPhotoRelation = await sendMediaToFamilyGroup(user, familyGroup, photoId, photoSQL, send_photo_relationSQL)
        return newPhotoRelation
    } catch (e) {
        throw e
    }
}
exports.sendVideoToFamilyGroup = async function (user, familyGroup, videoId) {
    try {
        const newVideoRelation = await sendVideoToFamilyGroup(user, familyGroup, videoId, videoSQL, send_video_relationSQL)
        return newVideoRelation
    } catch (e) {
        throw e
    }
}
async function sendMediaToFamilyGroup(user, familyGroup, mediaId, MediaSQL, send_media_relation_param) {
    try {
        const media = await MediaSQL.findByPk(mediaId)
        if (!media) {
            throw Error("Unable to fetch mediaId: " + mediaId)
        }
        if (media.userId != user.id) {
            throw Error("This Media doesn't belong to userID: " + user.id)
        }

        let userType = user.user_type
        checkCorrectType(userType)
        // check if are friends
        const familyGroupMembersOfType = await familyGroup[`get${userType}s`]
        if (!familyGroupMembersOfType) {
            throw Error("No family members are of this user type: " + userType)
        }
        let partOfFamilyGroup = false
        familyGroupMembersOfType.forEach(fm => {
            if (fm.id == user.id) {
                partOfFamilyGroup = true
            }
        })
        if (!partOfFamilyGroup) {
            throw Error("Not part of this family group")
        }

        const relation = await send_media_relation_param.create({
            receiverId: familyGroup.id,
            receiverType: "Family Group",
            mediaId: media.id
        })
        return relation
    } catch (e) {
        throw e
    }

}
exports.getAllPhotosMetaDataUploadedByUser = async function (user) {
    try {
        const meta = await photoSQL.findAll({
            where: {
                id: user.id
            }
        })
        return meta
    } catch (e) {
        throw e
    }
}
exports.getAllVideosMetaDataUploadedByUser = async function (user) {
    try {
        const meta = await videoSQL.findAll({
            where: {
                id: user.id
            }
        })
        return meta
    } catch (e) {
        throw e
    }
}
exports.getPhoto = async function (photoId, userId, user_type) {
    try {
        const photoMeta = await checkImageAccess(photoId, userId, user_type)
        const img = await readfile("." + photoMeta.source)
        if (!img) {
            throw Error("Unable to fetch photo")
        }
        return img
    } catch (e) {
        throw e
    }

}
exports.streamVideo = async function (videoId, userId, user_type) {
    try {
        const videoMeta = await checkVideoAccess(videoId, userId, user_type)

        return img
    } catch (e) {
        throw e
    }
}
async function checkVideoAccess(photoId, userId, user_type) {
    try {
        const user = await fetchUser(userId, user_type)
        if (!user) {
            throw Error("Unable to fetch userID: " + userId)
        }
        const video = await checkIfCanFetchMedia(req.originalUrl, videoSQL, send_video_relationSQL, user)
        return video
    } catch (e) {
        throw e
    }
};
async function checkImageAccess(photoId, userId, user_type) {
    try {
        const user = await fetchUser(userId, user_type)
        if (!user) {
            throw Error("Unable to fetch userID: " + userId)
        }
        const photo = await checkIfCanFetchMedia(photoId, photoSQL, send_photo_relationSQL, user)
        return photo
    } catch (e) {
        throw e
    }
};
async function fetchUser(userId, userType) {
    try {
        let user
        userType = userType.substring(0, userType.length - 1)
        console.log(userType)
        if (userType === 'EP') {
            user = await EPSQL.findByPk(userId);

        } else if (userType === 'EPAU') {
            user = await EPAUSQL.findByPk(userId);

        } else if (userType === 'ENPAU') {
            user = await ENPAUSQL.findByPk(userId);

        } else if (userType === 'resident') {
            user = await ResidentSQL.findByPk(userId);

        } else if (userType === 'Admin') {
            user = await AdminSQL.findByPk(userId);

        } else if (userType === 'Staff') {
            user = await StaffSQL.findByPk(userId);

        } else if (userType === 'System') {
            user = await SystemSQL.findByPk(userId);

        } else {
            throw Error("Invalid user type")
        }
        if (!user) {
            throw Error("Unable to fetch userID: " + userId)
        }
        return user
    } catch (e) {
        throw e
    }

}

async function checkIfCanFetchMedia(queriedMediaId, mediaSQL, send_media_relation_param, requestor) {

    const media = await mediaSQL.findOne({
        where: {
            id: queriedMediaId
        }
    })
    if (!media) {
        throw Error("File is corrupted")
    }
    if (media.userId == requestor.id) {
        return media
    }
    // Check if requestor is the epau controller
    const user = await fetchUser(media.userId,media.userType)
    if(!user){
        throw Error("Owner of media doesn't exist. Critical error.")
    }
    if(user.user_type =="EP" && user.EPControllerId == requestor.id){
        return media
    }else if(user.user_type =="resident" && user.ResidentControllerId == requestor.id){
        return media
    }
    const isSentToRequestor = await send_media_relation_param.findOne({
        where: {
            receiverType: requestor.user_type,
            receiverId: requestor.id,
            mediaId: queriedMediaId
        }
    })
    if (!isSentToRequestor) {
        throw Error("Unauthorized")
    }
    return media
}