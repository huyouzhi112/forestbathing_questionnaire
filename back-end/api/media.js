"use strict";

const express = require('express');
const router = express.Router();

const crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../middleware/check-auth');
const friendHelper = require('../controllers/friend')
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const SystemSQL = require('../sql/src/models/long_term_care_models/system')
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user')
const ENPAUSQL = require('../sql/src/models/external_non_paying_autonomous_user')
const EPSQL = require('../sql/src/models/external_player')
const CentivizerPeopleSQL = require('../sql/src/models/centivizerpeople')
const StreamingCodesSQL = require('../sql/src/models/streaming_enpau_code')
const FamilyGroupSQL = require('../sql/src/models/family_group')
// Import helper function
const helper = require('../functions/helper');
const login = require('../controllers/login')
const edit_account = require('../controllers/edit_account')
const { Joi, celebrate } = require('celebrate');
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')
const errors_list = require('../controllers/errors');
const extractFile = require("../middleware/file");
const mediaHelper = require("../controllers/media")
const global = require("../controllers/globals")
const permissionChecker = require('../controllers/permissionChecker')
const PhysicalUnitSQL = require('../sql/src/models/physical_unit');
const PhysicalUnitHistorySQL = require('../sql/src/models/physical_unit_history');
const videoSQL = require("../sql/src/models/media/video")
const photoSQL = require("../sql/src/models/media/photo")
let fs = require("fs"),
    http = require("http"),
    url = require("url"),
    path = require("path");
async function getUserFromParamsIfYouAreUserOrIfYouControlUserAndCheckFriendType(req, res, callbackFunction) {
    try {
        let user_type = req.params.user_type
        let receiver_type = req.params.receiver_type
        let userID = req.params.userID
        let receiverID = req.params.receiverID
        // Check both users exist
        let user
        if (user_type == global.EP) {
            user = await EPSQL.findByPk(req.params.userID)
        } else if (user_type == global.EPAU) {
            user = await EPAUSQL.findByPk(req.params.userID)

        } else if (user_type == global.ENPAU) {
            user = await ENPAUSQL.findByPk(req.params.userID)

        } else if (user_type == global.resident) {
            user = await ResidentSQL.findByPk(req.params.userID)
        } else {
            throw Error("Invalid user type")
            // return res.status(400).json({
            // success: false,
            // error: "Invalid user type"
            // })
        }
        if (!user) {
            throw Error("Unable to fetch userID: " + userID)
        }
        let receiver
        if (receiver_type == global.EP) {
            receiver = await EPSQL.findByPk(req.params.receiverID)

        } else if (receiver_type == global.EPAU) {
            receiver = await EPAUSQL.findByPk(req.params.receiverID)

        } else if (receiver_type == global.ENPAU) {
            receiver = await ENPAUSQL.findByPk(req.params.receiverID)

        } else if (receiver_type == global.resident) {
            receiver = await ResidentSQL.findByPk(req.params.receiverID)

        } else if (receiver_type == 'family_group') {
            receiver = await FamilyGroupSQL.findByPk(req.params.receiverID)

        } else {
            throw Error("Invalid receiver type")
            // return res.status(400).json({
            //     success: false,
            //     error: "Invalid friend type"
            // })
        }
        if (!receiver) {
            throw Error("Unable to fetch receiverID: " + receiverID)
        }
        // These requests are done by yourself
        if (req.userData.user_type == user_type && req.userData.userID == userID) {
            await callbackFunction(user, receiver)
        }
        // If for resident or ep, check that you are in charge of that person
        // These requests are done by person in charge
        else if (user_type == global.EP && req.userData.user_type == global.EPAU) {
            if (user.EPControllerId != req.userData.userID) {
                // return errors_list.unauthorized(res)
                throw Error("Unauthorized")
            }
            await callbackFunction(user, receiver)
        } else if (user_type == global.resident && req.userData.user_type == global.EPAU) {
            // console.log(user.ResidentControllerId, req.userData.userID)
            if (user.ResidentControllerId != req.userData.userID) {
                // return errors_list.unauthorized(res)
                throw Error("Unauthorized")
            }
            await callbackFunction(user, receiver)
        }
        else {
            // return errors_list.unauthorized(res)
            throw Error("Unauthorized")
        }
    } catch (error) {
        console.log(error)
        throw error
    }


}
async function getUserFromParamsIfYouAreUserOrIfYouControlUser(req, res, callbackFunction) {
    try {
        let user_type = req.params.user_type
        let userID = req.params.userID
        // Check both users exist
        let user
        if (user_type == global.EP) {
            user = await EPSQL.findByPk(req.params.userID)
        } else if (user_type == global.EPAU) {
            user = await EPAUSQL.findByPk(req.params.userID)

        } else if (user_type == global.centivizerpeople) {
            user = await CentivizerPeopleSQL.findByPk(req.params.userID)

        } else if (user_type == global.ENPAU) {
            user = await ENPAUSQL.findByPk(req.params.userID)

        } else if (user_type == global.resident) {
            user = await ResidentSQL.findByPk(req.params.userID)
        } else {
            throw Error("Invalid user type")
            // return res.status(400).json({
            // success: false,
            // error: "Invalid user type"
            // })
        }
        if (!user) {
            throw Error("Unable to fetch userID: " + userID)
        }

        // These requests are done by yourself
        if (req.userData.user_type == user_type && req.userData.userID == userID) {
            await callbackFunction(user)
        }
        // If for resident or ep, check that you are in charge of that person
        // These requests are done by person in charge
        else if (user_type == global.EP && req.userData.user_type == global.EPAU) {
            if (user.EPControllerId != req.userData.userID) {
                // return errors_list.unauthorized(res)
                throw Error("Unauthorized")
            }
            await callbackFunction(user)
        } else if (user_type == global.resident && req.userData.user_type == global.EPAU) {
            console.log(user.ResidentControllerId, req.userData.userID)
            if (user.ResidentControllerId != req.userData.userID) {
                // return errors_list.unauthorized(res)
                throw Error("Unauthorized")
            }
            await callbackFunction(user)
        }
        else {
            console.log(req.userData.user_type)
            // return errors_list.unauthorized(res)
            throw Error("Unauthorized")
        }
    } catch (error) {
        console.log(error)
        throw error
    }


}
router.route('/send-media/:user_type/:userID/:receiver_type/:receiverID/:media_type/:mediaId/')
    .post(checkAuth, async function (req, res) {
        try {
            if (req.params.media_type === 'video') {

            } else if (req.params.media_type === 'photo') {

            } else {
                return res.status(400).json({
                    success: false,
                    error: "Invalid media_type"
                })
            }
            await getUserFromParamsIfYouAreUserOrIfYouControlUserAndCheckFriendType(req, res, async (user, receiver) => {
                let relation
                if (req.params.receiver_type === 'family_group') {
                    if (req.params.media_type === 'video') {
                        relation = await mediaHelper.sendVideoToFamilyGroup(user, receiver, req.params.mediaId, req.body.message)

                    } else if (req.params.media_type === 'photo') {
                        relation = await mediaHelper.sendPhotoToFamilyGroup(user, receiver, req.params.mediaId, req.body.message)

                    }
                } else {
                    if (req.params.media_type === 'video') {
                        relation = await mediaHelper.sendVideoToFriend(user, receiver, req.params.mediaId, req.body.message)

                    } else if (req.params.media_type === 'photo') {
                        relation = await mediaHelper.sendPhotoToFriend(user, receiver, req.params.mediaId, req.body.message)

                    }
                }
                return res.status(200).json({
                    success: true,
                    message: `Successfully sent ${req.params.media_type} to ${req.params.receiver_type}ID: ${req.params.receiverID}`,
                    relation: relation
                })

            })

        } catch (error) {
            return errors_list.general(res, error);
        }

    })

router.route('/tag-media/:tag_name/:media_type/:mediaId/')
    .post(checkAuth, async function (req, res) {
        try {
            if (req.params.media_type === 'video') {

            } else if (req.params.media_type === 'photo') {

            } else {
                return res.status(400).json({
                    success: false,
                    error: "Invalid media_type"
                })
            }
            let tag_name = req.params.tag_name.toLowerCase().trim()
            let relation
            if (req.params.media_type === 'video') {
                relation = await mediaHelper.attachTagToVideo(req.params.mediaId, tag_name, req.userData.userID, req.userData.user_type)

            } else if (req.params.media_type === 'photo') {
                relation = await mediaHelper.attachTagToPhoto(req.params.mediaId, tag_name, req.userData.userID, req.userData.user_type)

            }
            return res.status(200).json({
                success: true,
                message: `Successfully added tag: ${tag_name} to ${req.params.media_type}ID: ${req.params.mediaId}`,
                relation: relation
            })

        } catch (error) {
            console.log(error)
            return errors_list.general(res, error);
        }

    })
router.route('/upload-media/:user_type/:userID')
    .post(checkAuth, async function (req, res, next) {
        try {

            await getUserFromParamsIfYouAreUserOrIfYouControlUser(req, res, async (user) => {
                req.user = user
                next()
            })

        } catch (error) {
            return errors_list.general(res, error);
        }

    }, extractFile, async function (req, res) {
        try {
            if (req.body.newPrivacyPolicy === global.privacy_policy_private ||
                req.body.newPrivacyPolicy === global.privacy_policy_friends ||
                req.body.newPrivacyPolicy === global.privacy_policy_family ||
                req.body.newPrivacyPolicy === global.privacy_policy_friends_and_family ||
                req.body.newPrivacyPolicy === global.privacy_policy_public) {

            } else {
                req.body.newPrivacyPolicy = global.privacy_policy_private
            }

            let media
            // console.log(req.file)
            if (req.file.mimetype == 'video/mp4' || req.file.mimetype == 'video/quicktime') {
                media = await mediaHelper.uploadVideo(req.user, req.body, req.file)

            } else {
                media = await mediaHelper.uploadPhoto(req.user, req.body, req.file)
            }
            return res.status(201).json({
                success: true,
                message: `Successfully uploaded ${req.file.mimetype} file onto account for ${req.params.userID}`,
                mediaId: media.id
            })
        } catch (error) {
            console.log(error)
            return errors_list.general(res, error);
        }
    })
router.route('/upload-affiliation-media/:affiliationId/:unitId')
    .post(celebrate({
        params: Joi.object().keys({
            affiliationId: Joi.string().length(36).required(),
            unitId: Joi.string().length(36).required()
        }),
    }), extractFile, async function (req, res) {
        try {
            if (req.body.newPrivacyPolicy === global.privacy_policy_private ||
                req.body.newPrivacyPolicy === global.privacy_policy_friends ||
                req.body.newPrivacyPolicy === global.privacy_policy_family ||
                req.body.newPrivacyPolicy === global.privacy_policy_friends_and_family ||
                req.body.newPrivacyPolicy === global.privacy_policy_public) {

            } else {
                req.body.newPrivacyPolicy = global.privacy_policy_private
            }
            const affiliation = await AffiliationSQL.findByPk(req.params.affiliationId)
            if (!affiliation) {
                return res.status(404).json({
                    success: false,
                    error: "Unable to fetch affiliationID" + req.params.affiliationId
                })
            }
            const unitHistory = await PhysicalUnitHistorySQL.findOne({
                where: {
                    physicalUnitId: req.params.unitId,
                    status: global.physical_unit_status_being_rented,
                    affiliationId: req.params.affiliationId
                }
            })
            if (!unitHistory) {
                return res.status(400).json({
                    success: false,
                    error: "This unit does not belong to this affiliation"
                })
            }
            let media
            let nullUser = {
                id: null,
                user_type: null
            }
            req.body.affiliationId  = req.params.affiliationId,
            req.body.physicalUnitId = req.params.unitId
            // console.log(req.file)
            if (req.file.mimetype == 'video/mp4' || req.file.mimetype == 'video/quicktime') {
                media = await mediaHelper.uploadVideo(nullUser, req.body, req.file)

            } else {
                media = await mediaHelper.uploadPhoto(nullUser, req.body, req.file)
            }
            return res.status(201).json({
                success: true,
                message: `Successfully uploaded ${req.file.mimetype} file onto affiliationId: ${req.params.affiliationId} for unitId: ${req.params.unitId}`,
                mediaId: media.id
            })
        } catch (error) {
            console.log(error)
            return errors_list.general(res, error);
        }
    })

router.route('/update-profile-picture/:user_type/:userID/:mediaId/')
    .put(checkAuth, async function (req, res) {
        try {
            await getUserFromParamsIfYouAreUserOrIfYouControlUser(req, res, async (user) => {
                await mediaHelper.updateProfilePicture(user, req.params.mediaId)
                return res.status(200).json({
                    success: true,
                    message: `Successfully updated profile picture to ${user.profilePicture}`,
                    profilePictureID: user.profilePicture
                })

            })

        } catch (error) {
            return errors_list.general(res, error);
        }

    })

router.put('/update-media-privacy/:media_type/:mediaId', checkAuth, async function (req, res) {
    try {
        // check privacy policies
        if (!req.body.newPrivacyPolicy) {
            return res.status(400).json({
                success: false,
                error: "Missing new privacy policy."
            })
        }
        if (req.body.newPrivacyPolicy === "private" ||
            req.body.newPrivacyPolicy === "shown to friends" ||
            req.body.newPrivacyPolicy === "shown to family" ||
            req.body.newPrivacyPolicy === "shown to friends and family" ||
            req.body.newPrivacyPolicy === "public") {

        } else {
            return res.status(400).json({
                success: false,
                error: "Invalid new privacy policy."
            })
        }
        let media
        if (req.params.media_type === 'video') {
            media = await mediaHelper.changePrivacyForVideo(req.userData.userID, req.userData.user_type, req.params.mediaId, req.body.newPrivacyPolicy)

        } else if (req.params.media_type === 'photo') {
            media = await mediaHelper.changePrivacyForPhoto(req.userData.userID, req.userData.user_type, req.params.mediaId, req.body.newPrivacyPolicy)
        } else {
            throw Error("Invalid Media Type")
        }
        return res.status(200).json({
            success: true,
            message: `Successfully added tag: ${tag_name} to ${req.params.media_type}ID: ${req.params.mediaId}`,
            media: media
        })

    } catch (error) {
        console.log(error)
        return errors_list.general(res, error);
    }
})

// Privacy not used here because its impossible to guess photoID, this returns the photo meta data
router.route('/photos/:photoID')
    .get(checkAuth, async function (req, res) {
        try {
            const imageMeta = await photoSQL.findByPk(req.params.photoID)
            if (!imageMeta) {
                return res.status(404).json({
                    success: false,
                    error: "Unable to fetch photoID: " + req.params.photoID
                })
            }
            return res.status(200).json({
                sucess: true,
                imageMeta: imageMeta
            })
        } catch (error) {
            console.log(error)
            return errors_list.general(res, error);
        }
    })

// .delete()

// Since not just EPAU Controller or themself can access this route, don't use getUserFromParamsIfYouAreUserOrIfYouControlUser
// Friends, family group members may also be able to access this photo
// router.route('/videos/:videoID')
//     .get(async function (req, res) {
//         try {
//             const video = await videoSQL.findByPk(req.params.videoID)
//             if (!video) {
//                 return res.status(404).json({
//                     success: false,
//                     error: "Unable to fetch videoID: " + req.params.videoID
//                 })
//             }
//             var file = path.join(process.cwd(), video.source);
//             console.log(file, process.cwd(), video.source)
//             fs.stat(file, function (err, stats) {
//                 if (err) {
//                     if (err.code === 'ENOENT') {
//                         // 404 Error if file not found
//                         return res.sendStatus(404);
//                     }
//                     res.end(err);
//                 }
//                 var range = req.headers.range;
//                 if (!range) {
//                     // 416 Wrong range
//                     return res.sendStatus(416);
//                 }
//                 var positions = range.replace(/bytes=/, "").split("-");
//                 var start = parseInt(positions[0], 10);
//                 var total = stats.size;
//                 var end = positions[1] ? parseInt(positions[1], 10) : total - 1;
//                 var chunksize = (end - start) + 1;

//                 res.writeHead(206, {
//                     "Content-Range": "bytes " + start + "-" + end + "/" + total,
//                     "Accept-Ranges": "bytes",
//                     "Content-Length": chunksize,
//                     "Content-Type": video.mimetype
//                 });

//                 var stream = fs.createReadStream(file, { start: start, end: end })
//                     .on("open", function () {
//                         stream.pipe(res);
//                     }).on("error", function (err) {
//                         res.end(err);
//                     });
//             })
//         } catch (error) {
//             console.log(error)
//             return errors_list.general(res, error);
//         }

//     })
// .delete()

router.get('/get-all-media-uploaded-by/:user_type/:userID/', checkAuth, async function (req, res) {
    try {
        const photos = await mediaHelper.getAllPhotosMetaDataUploadedByUserBasedOnRequestorPermission(req.params.userID, req.params.user_type, req.userData.userID, req.userData.user_type)
        const videos = await mediaHelper.getAllVideosMetaDataUploadedByUserBasedOnRequestorPermission(req.params.userID, req.params.user_type, req.userData.userID, req.userData.user_type)
        return res.status(200).json({
            success: true,
            photos: photos,
            videos: videos
        })

    } catch (error) {
        console.log(error)
        return errors_list.general(res, error);
    }
})
router.get('/get-all-media-sent-to/:user_type/:userID/', checkAuth, async function (req, res) {
    try {
        await getUserFromParamsIfYouAreUserOrIfYouControlUser(req, res, async (user) => {
            const media = await mediaHelper.getAllMediaSentToUser(user)
            return res.status(200).json({
                success: true,
                photos: media.photos,
                videos: media.videos
            })
        })
    } catch (error) {
        console.log(error)
        return errors_list.general(res, error);
    }
})
router.get('/get-affiliation-photos/:affiliationId', checkAuth, async function (req, res) {
    try {
        let user
        if(req.userData.user_type === global.admin){
            user = await AdminSQL.findByPk(req.userData.userID)
            if(!user){
                return res.status(404).json({
                    success:false,
                    error:"Unable to fetch userId: " + req.userData.userID
                })
            }
        
        }else if(req.userData.user_type === global.staff){
            user = await AdminSQL.findByPk(req.userData.userID)
            if(!user){
                return res.status(404).json({
                    success:false,
                    error:"Unable to fetch userId: " + req.userData.userID
                })
            }
        }else{
            return res.status(401).json({
                success:false,
                error:"Unauthorized"
            })
        }
        if(user.affiliationId!==req.params.affiliationId){
            return res.status(401).json({
                success:false,
                error:"Unauthorized"
            })
        }
/*         let unitHistoriesCurrentlyRenting = await PhysicalUnitHistorySQL.findAll({
            where:{
                affiliationId:req.params.affiliationId,
                status:global.physical_unit_status_being_rented,
            }
        })
        let unitIds = []
        unitHistoriesCurrentlyRenting.forEach(u=>{
            unitIds.push(u.physicalUnitId)
        }) */
        let photos = await photoSQL.findAll({
            where:{
                // [Op.or]:unitIds,
                affiliationId:req.params.affiliationId                
            }
        })
        return res.status(200).json({
            success: true,
            photos: photos,
        });

    } catch (error) {
        console.log(error);
        return errors_list.general(error);
    }
})
router.get('/get-affiliation-photos-sorted-by-user/:affiliationId', checkAuth, async function (req, res) {
    try {
        let user
        if(req.userData.user_type === global.admin){
            user = await AdminSQL.findByPk(req.userData.userID)
            if(!user){
                return res.status(404).json({
                    success:false,
                    error:"Unable to fetch userId: " + req.userData.userID
                })
            }
        
        }else if(req.userData.user_type === global.staff){
            user = await AdminSQL.findByPk(req.userData.userID)
            if(!user){
                return res.status(404).json({
                    success:false,
                    error:"Unable to fetch userId: " + req.userData.userID
                })
            }
        }else{
            return res.status(401).json({
                success:false,
                error:"Unauthorized"
            })
        }
        if(user.affiliationId!==req.params.affiliationId){
            return res.status(401).json({
                success:false,
                error:"Unauthorized"
            })
        }

        let photos = await photoSQL.findAll({
            where:{
                // [Op.or]:unitIds,
                affiliationId:req.params.affiliationId                
            }
        })
        let residentPhotos = {}
        let residents = await ResidentSQL.findAll({
            where:{
                affiliationId:req.params.affiliationId                
            }
        })
        residents.forEach((resident)=>{
            residentPhotos[resident.id] = []
        })
        photos.forEach((photo)=>{
            if(photo.userId && photo.user_type){
                residentPhotos[photo.userId].push(photo)
            }
        })
        return res.status(200).json({
            success: true,
            residentPhotos: residentPhotos,
        });

    } catch (error) {
        console.log(error);
        return errors_list.general(error);
    }
})
router.get('/get-unit-photos/:affiliationId/:unitId', checkAuth, async function (req, res) {
    try {
        let user
        if(req.userData.user_type === global.admin){
            user = await AdminSQL.findByPk(req.userData.userID)
            if(!user){
                return res.status(404).json({
                    success:false,
                    error:"Unable to fetch userId: " + req.userData.userID
                })
            }
        
        }else if(req.userData.user_type === global.staff){
            user = await AdminSQL.findByPk(req.userData.userID)
            if(!user){
                return res.status(404).json({
                    success:false,
                    error:"Unable to fetch userId: " + req.userData.userID
                })
            }
        }else{
            return res.status(401).json({
                success:false,
                error:"Unauthorized"
            })
        }
        if(user.affiliationId!==req.params.affiliationId){
            return res.status(401).json({
                success:false,
                error:"Unauthorized"
            })
        }
/*         let unitHistoriesCurrentlyRenting = await PhysicalUnitHistorySQL.findAll({
            where:{
                affiliationId:req.params.affiliationId,
                status:global.physical_unit_status_being_rented,
            }
        })
        let unitIds = []
        unitHistoriesCurrentlyRenting.forEach(u=>{
            unitIds.push(u.physicalUnitId)
        }) */

        let photos = await photoSQL.findAll({
            where:{
                // [Op.or]:unitIds,
                physicalUnitId: req.params.unitId,
                affiliationId:req.params.affiliationId                
            }
        })
        return res.status(200).json({
            success: true,
            photos: photos,
        });

    } catch (error) {
        console.log(error);
        return errors_list.general(error);
    }
})
router.post('/tag-photo-with-user/:photoID/:residentID', checkAuth, async function (req, res) {
    try {
        let resident = await ResidentSQL.findByPk(req.params.residentID);
        if (!resident) { return errors_list.resident_not_found(res, req.params.residentID); }

        let permission_error = await permissionChecker.permissionErrorOverResident(req, res, resident, req.userData.user_type, req.userData.userID);
        if (permission_error) { return permission_error; }

        let photo = await photoSQL.findByPk(req.params.photoID);
        if (!photo) { return errors_list.photo_not_found(res, req.params.photoID); }
        if(resident.affiliationId != photo.affiliationId){
            return res.status(401).json({
                success:false,
                error: "Photo was not taken at the affiliation of the resident"
            })
        }
        photo.user_type = global.resident;
        photo.userId = req.params.residentID;
        photo.residentId = req.params.residentID;

        await photo.save();

        return res.status(200).json({
            success: true,
            photo: photo,
        });

    } catch (error) {
        console.log(error);
        return errors_list.general(error);
    }
})
module.exports = router;