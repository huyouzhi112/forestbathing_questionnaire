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
const PhotoSQL = require('../sql/src/models/media/photo')
const send_photo_relationSQL = require('../sql/src/models/media/send_photo_relation')
const send_video_relationSQL= require('../sql/src/models/media/send_video_relation')
const VideoSQL = require('../sql/src/models/media/video')



function foreignKeyDelete(table, search){
    table.updateMany({deleteAt:new Date().toISOString()},{where:search})
}
function deleteFriends(user_type, id){

    foreignKeyDelete(sequelize.models[`${userType}_EPAU_friend`], {user_type:user_type, userId:id})
    foreignKeyDelete(sequelize.models[`${userType}_ENPAU_friend`], {user_type:user_type, userId:id})
    foreignKeyDelete(sequelize.models[`${userType}_EP_friend`], {user_type:user_type, userId:id})
    foreignKeyDelete(sequelize.models[`${userType}_resident_friend`], {user_type:user_type, userId:id})

    foreignKeyDelete(sequelize.models[`EPAU_${userType}_friend_request`], {user_type:user_type, userId:id})
    foreignKeyDelete(sequelize.models[`ENPAU_${userType}_friend_request`], {user_type:user_type, userId:id})
    foreignKeyDelete(sequelize.models[`EP_${userType}_friend_request`], {user_type:user_type, userId:id})
    foreignKeyDelete(sequelize.models[`resident_${userType}_friend_request`], {user_type:user_type, userId:id})

    foreignKeyDelete(sequelize.models[`${userType}_EPAU_friend_request`], {user_type:user_type, userId:id})
    foreignKeyDelete(sequelize.models[`${userType}_ENPAU_friend_request`], {user_type:user_type, userId:id})
    foreignKeyDelete(sequelize.models[`${userType}_EP_friend_request`], {user_type:user_type, userId:id})
    foreignKeyDelete(sequelize.models[`${userType}_resident_friend_request`], {user_type:user_type, userId:id})

}
function deleteMedias(user_type, id){
    // delete media uploaded by user
    await PhotoSQL.find({where:{id:id, user_type:user_type}})
    await VideoSQL.find({where:{id:id, user_type:user_type}})
    // delete media sent and received by user
    foreignKeyDelete(send_video_relationSQL,{id:id, user_type:user_type})
    foreignKeyDelete(send_photo_relationSQL)
    
}
function deleteResident(id){
    // delete game data

    // delete friendships and friend requests
    deleteFriends(global.resident, id)
    // delete meta of photos uploaded, photos sent, photos received
    foreignKeyDelete(photo,{user_type:user_type, userId:id})
    foreignKeyDelete(photo,{user_type:user_type, userId:id})
    // delete physical photos uploaded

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