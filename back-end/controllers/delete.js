const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const resident_EPAU_friend = require('../sql/src/models/friends/resident_EPAU_friend')
const resident_ENPAU_friend = require('../sql/src/models/friends/resident_ENPAU_friend')
const resident_EP_friend = require('../sql/src/models/friends/resident_EP_friend')
const resident_resident_friend = require('../sql/src/models/friends/resident_resident_friend')
const resident_EPAU_friend_request = require('../sql/src/models/friend_requests/resident_EPAU_friend_request')
const resident_ENPAU_friend_request = require('../sql/src/models/friend_requests/resident_ENPAU_friend_request')
const resident_EP_friend_request = require('../sql/src/models/friend_requests/resident_EP_friend_request')
const resident_resident_friend_request = require('../sql/src/models/friend_requests/resident_resident_friend_request')
const PhotoSQL = require('../sql/src/models/media/EPAU_photo')
const send_photo_relationSQL = require('../sql/src/models/media/send_photo_relation')
const send_video_relationSQL= require('../sql/src/models/media/send_video_relation')
const VideoSQL = require('../sql/src/models/media/EP_video')



function foreignKeyDelete(table, search){
    table.updateMany({deleteAt:new Date().toISOString()},{where:search})
}
function deleteFriends(user_type, id){
    // Delete all friend relations
    foreignKeyDelete(sequelize.models[`${userType}_EPAU_friend`], {user_type:user_type, userId:id})
    foreignKeyDelete(sequelize.models[`${userType}_ENPAU_friend`], {user_type:user_type, userId:id})
    foreignKeyDelete(sequelize.models[`${userType}_EP_friend`], {user_type:user_type, userId:id})
    foreignKeyDelete(sequelize.models[`${userType}_resident_friend`], {user_type:user_type, userId:id})

    foreignKeyDelete(sequelize.models[`EPAU_${userType}_friend`], {user_type:user_type, friendId:id})
    foreignKeyDelete(sequelize.models[`ENPAU_${userType}_friend`], {user_type:user_type, friendId:id})
    foreignKeyDelete(sequelize.models[`EP_${userType}_friend`], {user_type:user_type, friendId:id})
    foreignKeyDelete(sequelize.models[`resident_${userType}_friend`], {user_type:user_type, friendId:id})


    // Delete all friend requests received
    foreignKeyDelete(sequelize.models[`EPAU_${userType}_friend_request`], {user_type:user_type, receiverId:id})
    foreignKeyDelete(sequelize.models[`ENPAU_${userType}_friend_request`], {user_type:user_type, receiverId:id})
    foreignKeyDelete(sequelize.models[`EP_${userType}_friend_request`], {user_type:user_type, receiverId:id})
    foreignKeyDelete(sequelize.models[`resident_${userType}_friend_request`], {user_type:user_type, receiverId:id})

    // Delete all friend requests sent
    foreignKeyDelete(sequelize.models[`${userType}_EPAU_friend_request`], {user_type:user_type, requestorId:id})
    foreignKeyDelete(sequelize.models[`${userType}_ENPAU_friend_request`], {user_type:user_type, requestorId:id})
    foreignKeyDelete(sequelize.models[`${userType}_EP_friend_request`], {user_type:user_type, requestorId:id})
    foreignKeyDelete(sequelize.models[`${userType}_resident_friend_request`], {user_type:user_type, requestorId:id})

}
function deleteMedias(user_type, id){
    // delete media uploaded by user
    const photos = await PhotoSQL.find({where:{id:id, user_type:user_type}})
    const videos = await VideoSQL.find({where:{id:id, user_type:user_type}})
    // delete received by user
    foreignKeyDelete(send_video_relationSQL,{receiverId:id, receiverType:user_type})
    foreignKeyDelete(send_photo_relationSQL,{receiverId:id, receiverType:user_type})
    // delete sent by user
    foreignKeyDelete(send_video_relationSQL,{mediaId:photos})
    foreignKeyDelete(send_photo_relationSQL,{mediaId:videos})
    // delete entity 
    foreignKeyDelete(PhotoSQL, {user_type:user_type, userId:id})
    foreignKeyDelete(VideoSQL, {user_type:user_type, userId:id})
    // delete from disk?

}
function deleteResident(id){
    // delete game data

    // delete friendships and friend requests
    deleteFriends(global.resident, id)
    // delete meta of photos uploaded, photos sent, photos received
    deleteMedias(global.resident,id)
    // delete affiliation request if exists

}
function affiliationDelete(id){

    // check if units have been returned yet, if not cannot be deleted

    // check if the resident has any relation to EPAU, must be first unsubscribed from the affilaition

    // delete groups

    // delete residents
    
    // delete staffs

    // delete affiliation requests
    
    // delete admin
}