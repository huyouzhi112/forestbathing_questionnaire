"use strict"
const sequelize = require('../sql/database/connection')
const { Op } = require('sequelize');
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const SystemSQL = require('../sql/src/models/long_term_care_models/system')
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user')
const ENPAUSQL = require('../sql/src/models/external_non_paying_autonomous_user')
const EPSQL = require('../sql/src/models/external_player')
const CentivizerPeopleSQL = require('../sql/src/models/centivizerpeople')


const photoSQL = require("../sql/src/models/media/photo")
const videoSQL = require("../sql/src/models/media/video")
const photo_tag_relationSQL = require("../sql/src/models/media/photo_tag_relation")
const tagSQL = require("../sql/src/models/media/tag")
const video_tag_relationSQL = require("../sql/src/models/media/video_tag_relation")
// const send_video_relationSQL = require("../sql/src/models/media/send_video_relation")
// const send_photo_relationSQL = require("../sql/src/models/media/send_photo_relation")
const global = require("../controllers/globals")

const fs = require('fs');
const util = require('util');
const readfile = util.promisify(fs.readFile);
const ffmpeg = require('fluent-ffmpeg')    
const path = require("path");
const crypto = require('crypto')
// ffmpeg.setFfmpegPath("C:/ffmpeg/bin/ffmpeg.exe")
exports.uploadPhoto = async function (user, mediaDetails, file) {
    try {
        let fkRef = user.user_type + "Id"
        const photo = await photoSQL.create({
            userId: user.id,
            user_type: user.user_type,
            [fkRef]:user.id, 
            source: "/images/" + file.filename,
            mediaLat: mediaDetails.mediaLat,
            mediaLon: mediaDetails.mediaLon,
            originalFileName:file.originalname,
            description: mediaDetails.description,
            dateTaken: new Date(mediaDetails.dateTaken),
            title: mediaDetails.title,
            mimetype: file.mimetype,
            privacy: mediaDetails.newPrivacyPolicy || global.privacy_policy_private,
            affiliationId:mediaDetails.affiliationId,
            physicalUnitId:mediaDetails.physicalUnitId
        })
        // Tag media, if the tag doesn't exist, create the tag first 
        return photo
    } catch (e) {
        throw e
    }

}

const MIME_TYPE_MAP = {
    "image/png": "png",
    "image/jpeg": "jpeg",
    "image/jpg": "jpg",
    "video/mp4": "mp4",
    "video/quicktime" : "mov"
  };
exports.uploadVideo = async function (user, mediaDetails, file) {
    try {
        // let newFilename = file.filename.replace("."+MIME_TYPE_MAP[file.mimetype],"")
        let screenshotFilename = crypto
        .createHash("sha256")
        .update(file.originalname + Date.now()+ "PNG")
        .digest("hex");
        // video's file name is already hashed: file.filename
        let proc = new ffmpeg(path.join(process.cwd(),"/videos/" + file.filename))
        .takeScreenshots({
            count: 1,
            timemarks: ['0'], // number of seconds
            filename:  screenshotFilename+ ".png",
            size: '320x240'
        }, path.join(process.cwd(),"/thumbnails"), function (err) {
            console.log('screenshots were saved')
        });
        let fkRef = user.user_type + "Id"

        const video = await videoSQL.create({
            userId: user.id,
            user_type: user.user_type,
            [fkRef]:user.id, 
            source: "/videos/" + file.filename,
            thumbnail:"/thumbnails/" + screenshotFilename+ ".png",
            mediaLat: mediaDetails.mediaLat,
            mediaLon: mediaDetails.mediaLon,
            originalFileName:file.originalname,
            description: mediaDetails.description,
            dateTaken: mediaDetails.dateTaken,
            title: mediaDetails.title,
            mimetype: file.mimetype,
            privacy: mediaDetails.newPrivacyPolicy || global.privacy_policy_private,
            affiliationId:mediaDetails.affiliationId,
            physicalUnitId:mediaDetails.physicalUnitId
        })

        return video
    } catch (e) {
        throw e
    }

}
exports.changePrivacyForPhoto = async function (requestorId, requestor_type, mediaId, newPrivacyPolicy) {
    try {
        const photo = await changePrivacyForMedia(requestorId, requestor_type, mediaId, newPrivacyPolicy, photoSQL)
        return photo
    } catch (e) {
        throw e
    }
}
exports.changePrivacyForVideo = async function (requestorId, requestor_type, mediaId, newPrivacyPolicy) {
    try {
        const video = await changePrivacyForMedia(requestorId, requestor_type, mediaId, newPrivacyPolicy, videoSQL)
        return video
    } catch (e) {
        throw e
    }
}

async function checkPermissionForChangingMedia(requestorId, requestor_type, mediaId, MediaSQL) {
    const media = await MediaSQL.findByPk(mediaId)
    if (!media) {
        throw Error("Unable to fetch mediaId: " + mediaId)
    }
    const mediaOwner = await fetchUser(media.userId, media.user_type)

    const requestor = await fetchUser(requestorId, requestor_type)
    if (mediaOwner.id === requestor.id) {

    } else if (mediaOwner.user_type === global.EP && mediaOwner.EPControllerId == requestor.id) {

    } else if (mediaOwner.user_type === global.resident && mediaOwner.ResidentControllerId == requestor.id) {

    } else {
        throw Error("Unauthorized")
    }
    return media
}
async function changePrivacyForMedia(requestorId, requestor_type, mediaId, newPrivacyPolicy, MediaSQL) {
    try {
        const media = await checkPermissionForChangingMedia(requestorId, requestor_type, mediaId, MediaSQL)

        media.privacy = newPrivacyPolicy
        await media.save()
        return media

    } catch (e) {
        throw e
    }
}

exports.updateProfilePicture = async function (user, mediaId) {
    try {
        const photo = await photoSQL.findByPk(mediaId)
        if (!photo) {
            throw Error("Unable to fetch photoId: " + mediaId)
        }
        if (photo.userId != user.id) {
            throw Error("This photo isn't uploaded by userID:" + user.id)
        }
        user.profilePicture = photo.id
        await user.save()
        return user
    } catch (e) {
        throw e
    }
}
exports.attachTagToPhoto = async function (mediaId, tag_name, requestorId, requestor_type) {
    try {
        const newRelationship = await attachTagToMedia(tag_name, mediaId, requestorId, requestor_type, photoSQL, photo_tag_relationSQL)
        return newRelationship
    } catch (e) {
        throw e
    }
}
exports.attachTagToVideo = async function (mediaId, tag_name, requestorId, requestor_type) {
    try {
        const newRelationship = await attachTagToMedia(tag_name, mediaId, requestorId, requestor_type, videoSQL, video_tag_relationSQL)
        return newRelationship
    } catch (e) {
        throw e
    }
}
async function attachTagToMedia(tag_name, mediaId, requestorId, requestor_type, mediaSQL, media_tag_relation) {
    try {
        const media = await checkPermissionForChangingMedia(requestorId, requestor_type, mediaId, mediaSQL)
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
        // Check if has already been tagged with given tagname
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
exports.sendPhotoToFriend = async function (user, friend, photoId, message) {
    try {
        const newPhotoRelation = await sendMediaToFriend(user, friend, photoId, message, photoSQL, sequelize.models[`${user.user_type}_${friend.user_type}_send_photo`])
        return newPhotoRelation
    } catch (e) {
        throw e
    }
}
exports.sendVideoToFriend = async function (user, friend, videoId, message) {
    try {
        const newVideoRelation = await sendMediaToFriend(user, friend, videoId, message, videoSQL, sequelize.models[`${user.user_type}_${friend.user_type}_send_video`])
        return newVideoRelation
    } catch (e) {
        throw e
    }
}
// Only these types may have friends
function checkCorrectType(type) {
    if (type === global.EPAU) {

    } else if (type === global.ENPAU) {

    } else if (type === global.EP) {

    } else if (type === global.resident) {

    } else {
        throw Error("Invalid User Type");
    }
}
async function sendMediaToFriend(user, friend, mediaId, message, MediaSQL, send_media_relation_param) {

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
        let relatedByController 
        if((userType==global.EP&& user.EPControllerId == friend.id)||(userType==global.resident&& user.ResidentControllerId == friend.id)){
            relatedByController = true
        }else if((friendType==global.EP&& friend.EPControllerId == user.id)||(friendType==global.resident&& friend.ResidentControllerId == user.id)){
            relatedByController = true
        }else{
            relatedByController = false
        }

        // check if are friends
        const areFriends = await sequelize.models[`${userType}_${friendType}_friend`].findOne({
            where: {
                userId: user.id,
                friendId: friend.id
            }
        })
        if (!relatedByController&&!areFriends) {
            throw Error("Not Friends or the controller of the user")
        }
        const alreadyExistingRelation = await send_media_relation_param.findOne({
            where: {
                senderType: user.user_type,
                senderId: user.id,
                receiverId: friend.id,
                receiverType: friendType,
                mediaId: media.id
            }
        })
        if (alreadyExistingRelation) {
            throw Error(`MediaID: ${media.id} has already been sent from users ${user.id} to ${friend.id}`)
        }
        const relation = await send_media_relation_param.create({
            senderType: user.user_type,
            senderId: user.id,
            receiverId: friend.id,
            receiverType: friendType,
            mediaId: media.id,
            message: message
        })
        return relation
    } catch (e) {
        throw e
    }
}
exports.sendPhotoToFamilyGroup = async function (user, familyGroup, photoId, message) {
    try {
        const newPhotoRelation = await sendMediaToFamilyGroup(user, familyGroup, photoId, message, photoSQL, null)
        return newPhotoRelation
    } catch (e) {
        throw e
    }
}
exports.sendVideoToFamilyGroup = async function (user, familyGroup, videoId, message) {
    try {
        const newVideoRelation = await sendVideoToFamilyGroup(user, familyGroup, videoId, message, videoSQL, null)
        return newVideoRelation
    } catch (e) {
        throw e
    }
}
async function sendMediaToFamilyGroup(user, familyGroup, mediaId, message, MediaSQL, send_media_relation_param) {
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
            mediaId: media.id,
            message: message
        })
        return relation
    } catch (e) {
        throw e
    }

}
exports.getAllPhotosMetaDataUploadedByUserBasedOnRequestorPermission = async function (userId, user_type, requestorId, requestor_type) {
    try {
        const meta = getAllMediaMetaDataUploadedByUserBasedOnRequestorPermission(userId, user_type, requestorId, requestor_type, photoSQL)
        return meta
    } catch (e) {
        throw e
    }
}

exports.getAllVideosMetaDataUploadedByUserBasedOnRequestorPermission = async function (userId, user_type, requestorId, requestor_type) {
    try {
        const meta = getAllMediaMetaDataUploadedByUserBasedOnRequestorPermission(userId, user_type, requestorId, requestor_type, videoSQL)
        return meta
    } catch (e) {
        throw e
    }
}
async function getAllMediaMetaDataUploadedByUserBasedOnRequestorPermission(userId, user_type, requestorId, requestor_type, mediaSQL) {
    try {
        const requestor = await fetchUser(requestorId, requestor_type)
        const mediaOwner = await fetchUser(userId, user_type)

        if (mediaOwner.id === requestor.id) {
            const meta = await mediaSQL.findAll({
                where: {
                    userId: mediaOwner.id
                }
            })

            return meta
        } else if (mediaOwner.user_type === global.EP && mediaOwner.EPControllerId == requestor.id) {
            const meta = await mediaSQL.findAll({
                where: {
                    userId: mediaOwner.id
                }
            })
            return meta
        } else if (mediaOwner.user_type === global.resident && mediaOwner.ResidentControllerId == requestor.id) {
            const meta = await mediaSQL.findAll({
                where: {
                    userId: mediaOwner.id
                }
            })
            return meta
        } else {
            let arePartOfFamily = false
            const familyGroupsOfUser = await mediaOwner.getFamilyGroups()
            if (!familyGroupsOfUser) {
                console.log("Is this an error no family groups?")
            }
            const familyGroupsOfRequestor = await requestor.getFamilyGroups()
            if (!familyGroupsOfRequestor) {
                console.log("Is this an error no family groups?")
            }
            familyGroupsOfUser.forEach((fu) => {
                familyGroupsOfRequestor.forEach(fr => {
                    if (fu.id == fr.id) {
                        arePartOfFamily = true
                    }
                })
            })
            // let promises = []
            // familyGroupsOfUser.forEach(f=>{
            //     promises.push(f[`get${userType}s`])
            // })
            // const arrayOfArrayOfFamilyMembers = await Promise.all(promises)
            // arrayOfArrayOfFamilyMembers.forEach(array=>{
            //     array.forEach(familyMember=>{
            //         if(familyMember.id == )
            //     })
            // })
            let areFriends = false
            // Check if in the same family group 
            // Check if they are friends
            let userType = mediaOwner.user_type
            let friendType = requestor.user_type
            checkCorrectType(userType)
            checkCorrectType(friendType)
            // check if are friends
            const friendRelated = await sequelize.models[`${userType}_${friendType}_friend`].findOne({
                where: {
                    userId: mediaOwner.id,
                    friendId: requestor.id
                }
            })
            if (friendRelated) {
                areFriends = true
            }





            if (areFriends && arePartOfFamily) {
                const meta = await mediaSQL.findAll({
                    where: {
                        [Op.or]: [{
                            privacy: global.privacy_policy_family
                        },
                        {
                            privacy: global.privacy_policy_friends
                        },
                        {
                            privacy: global.privacy_policy_friends_and_family
                        }],
                        userId: mediaOwner.id,

                    }
                })
                return meta
            } else if (areFriends) {
                const meta = await mediaSQL.findAll({
                    where: {
                        [Op.or]: [{
                            privacy: global.privacy_policy_friends
                        },
                        {
                            privacy: global.privacy_policy_friends_and_family
                        }],
                        userId: mediaOwner.id,
                    }
                })
                return meta
            } else if (arePartOfFamily) {
                const meta = await mediaSQL.findAll({
                    where: {
                        [Op.or]: [{
                            privacy: global.privacy_policy_family
                        },
                        {
                            privacy: global.privacy_policy_friends_and_family
                        }],
                        userId: mediaOwner.id,
                    }
                })
                return meta
            } else {
                const meta = await mediaSQL.findAll({
                    where: {
                        privacy: global.privacy_policy_public,
                        userId: mediaOwner.id,
                    }
                })
                return meta
            }
        }



    } catch (e) {
        throw e
    }
}

exports.getAllMediaSentToUser = async function (user) {
    const photosArray = []
    const photosSent = await Promise.all([ 
        sequelize.models[`EPAU_${user.user_type}_send_photo`].findAll({ where: { receiverId: user.id } }),
        sequelize.models[`EP_${user.user_type}_send_photo`].findAll({ where: { receiverId: user.id } }),
        sequelize.models[`ENPAU_${user.user_type}_send_photo`].findAll({ where: { receiverId: user.id } }),
        sequelize.models[`resident_${user.user_type}_send_photo`].findAll({ where: { receiverId: user.id } })
    ])
    photosSent[0].forEach((p) => {
        photosArray.push(p.mediaId)
    })
    photosSent[1].forEach((p) => {
        photosArray.push(p.mediaId)
    })
    photosSent[2].forEach((p) => {
        photosArray.push(p.mediaId)
    })
    photosSent[3].forEach((p) => {
        photosArray.push(p.mediaId)
    })
    const photoMeta = await photoSQL.findAll({
        where: {
            id: photosArray
        }
    })
    // console.log(photosSent,photosArray)
    const videosArray = []
    const videosSent = await Promise.all([ 
        sequelize.models[`EPAU_${user.user_type}_send_video`].findAll({ where: { receiverId: user.id } }),
        sequelize.models[`EP_${user.user_type}_send_video`].findAll({ where: { receiverId: user.id } }),
        sequelize.models[`ENPAU_${user.user_type}_send_video`].findAll({ where: { receiverId: user.id } }),
        sequelize.models[`resident_${user.user_type}_send_video`].findAll({ where: { receiverId: user.id } })
    ])
    videosSent[0].forEach((p) => {
        // console.log(p)
        videosArray.push(p.mediaId)
    })
    videosSent[1].forEach((p) => {
        // console.log(p)
        videosArray.push(p.mediaId)
    })
    videosSent[2].forEach((p) => {
        // console.log(p)
        videosArray.push(p.mediaId)
    })
    videosSent[3].forEach((p) => {
        // console.log(p)
        videosArray.push(p.mediaId)
    })

    // console.log(videosArray)
    const videoMeta = await videoSQL.findAll({
        where: {
            id: videosArray
        }
    })

    return {
        photos: photoMeta,
        videos: videoMeta
    }
}
// These functions are special because need more checks for permissions
exports.getPhoto = async function (photoId, userId, user_type) {
    try {
        // const photoMeta = await checkImageAccess(photoId, userId, user_type)
        const photoMeta = await photoSQL.findByPk(photoId)
        if (!photoMeta) {
            throw Error("Unable to fetch photo meta")
        }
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
// EPAUs -> EPAU
async function fetchUser(userId, userType) {
    try {
        let user

        console.log(userType)
        if (userType === global.EP) {
            user = await EPSQL.findByPk(userId);

        } else if (user_type == global.centivizerpeople) {
            user = await CentivizerPeopleSQL.findByPk(req.params.userID)

        }else if (userType === global.EPAU) {
            user = await EPAUSQL.findByPk(userId);

        } else if (userType === global.ENPAU) {
            user = await ENPAUSQL.findByPk(userId);

        } else if (userType === global.resident) {
            user = await ResidentSQL.findByPk(userId);

        } else if (userType === global.admin) {
            user = await AdminSQL.findByPk(userId);

        } else if (userType === global.staff) {
            user = await StaffSQL.findByPk(userId);

        } else if (userType === global.system) {
            user = await SystemSQL.findByPk(userId);

        } else {
            console.log(userType)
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
    const user = await fetchUser(media.userId, media.user_type)
    if (!user) {
        throw Error("Owner of media doesn't exist. Critical error.")
    }
    if (user.user_type == global.EP && user.EPControllerId == requestor.id) {
        return media
    } else if (user.user_type == global.resident && user.ResidentControllerId == requestor.id) {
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