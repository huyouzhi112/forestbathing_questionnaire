"use strict"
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


exports.uploadPhoto = async function (user, mediaDetails, filename) {
    try {
        const photo = await photoSQL.create({
            userId: user.id,
            userType: user.user_type,
            source: "/images/" + filename,
            mediaLat: mediaDetails.mediaLat,
            mediaLon: mediaDetails.mediaLon,
            description: mediaDetails.description,
            dateTaken: mediaDetails.dateTaken,
            title: mediaDetails.title,

        })

        return photo
    } catch (e) {
        throw e
    }

}
exports.uploadVideo = async function (user, mediaDetails, filename) {
    try {
        const video = await videoSQL.create({
            userId: user.id,
            userType: user.user_type,
            source: "/videos/" + filename,
            mediaLat: mediaDetails.mediaLat,
            mediaLon: mediaDetails.mediaLon,
            description: mediaDetails.description,
            dateTaken: mediaDetails.dateTaken,
            title: mediaDetails.title,

        })

        return video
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
        const photoMeta = await checkImageAccess(photoId,userId,user_type)
        const img = await readfile("." + photoMeta.source)
        if(!img){
            throw Error("Unable to fetch photo")
        }
        return img
    } catch (e) {
        throw e
    }

}
exports.streamVideo = async function(videoId, userId, user_type){
    try {
        const videoMeta = await checkVideoAccess(videoId,userId,user_type)
        
        return img
    } catch (e) {
        throw e
    }
}
async function checkVideoAccess(photoId, userId, user_type) {
    try {
        const user = await fetchUser(userId,user_type)
        if(!user){
            throw Error("Unable to fetch userID: " + userId)
        }
        const video = await checkIfCanAcccess(req.originalUrl, videoSQL, send_video_relationSQL, user)
        return video
    } catch (e) {
        throw e
    }
};
async function checkImageAccess(photoId, userId, user_type) {
    try {
        const user = await fetchUser(userId,user_type)
        if(!user){
            throw Error("Unable to fetch userID: " + userId)
        }
        const photo = await checkIfCanAcccess(photoId, photoSQL, send_photo_relationSQL, user)
        return photo
    } catch (e) {
        throw e
    }
};
async function fetchUser(userId, userType) {
    try {
        let user
        userType = userType.substring(0,userType.length -1)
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

async function checkIfCanAcccess(queriedMediaId, mediaSQL, send_media_relation, requestor) {
    const media = await mediaSQL.findOne({
        where: {
            id: queriedMediaId
        }
    })
    if (!media) {
        throw Error("File is corrupted")
    }
    if(media.userId ==  requestor.id){
        return media
    }
    const isSentToRequestor = await send_media_relation.findOne({
        receiverType: requestor.user_type,
        receiverId: requestor.id,
        mediaId: queriedMediaId
    })
    if (!isSentToRequestor) {
        throw Error("Unauthorized")
    }
    return media
}