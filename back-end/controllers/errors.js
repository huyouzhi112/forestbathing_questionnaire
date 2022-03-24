"use strict";

exports.resident_not_found = function(res, residentID){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch resident ID: ' + residentID
    });
}

exports.photo_not_found = function(res, photoID){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch photo ID: ' + photoID
    });
}

exports.group_not_found = function(res, groupID){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch group ID: ' + groupID
    });
}

exports.group_data_access_denied = function(res){
    return res.status(401).json({
        success: false,
        message: "You do not have permission to access this group"
    });
}

exports.affiliation_not_found = function(res, affiliationID){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch affiliation ID: ' + affiliationID
    });
}

exports.linkedAccount_not_found = function(res, linkedAccountID){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch linkedAccount ID: ' + linkedAccountID
    });
}

exports.admin_not_found = function(res, adminID){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch admin ID: ' + adminID
    });
}

exports.staff_not_found = function(res, staffID){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch staff ID: ' + staffID
    });
}

exports.your_account_not_found = function(res){
    return res.status(404).json({
        success: false,
        message: "Could not find your account."
    });
}

exports.project_not_found = function(res){
    return res.status(404).json({
        success: false,
        message: "Could not find project."
    });
}

exports.primary_linked_account_not_found = function(res){
    return res.status(404).json({
        success: false,
        message: "Could not find the primary caregiver"
    });
}

exports.affiliation_not_found = function(res, affiliationID){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch affiliation ID: ' + affiliationID
    });
}

exports.notifications_not_found = function(res){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch notifications',
    });
}

exports.notification_with_id_not_found = function(res, id){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch notification ' + id,
    });
}

exports.family_groups_not_found = function(res){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch family groups',
    });
}

exports.family_group_with_name_not_found = function(res, name){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch family group with name ' + name,
    });
}

exports.duplicate_ids = function(res){
    return res.status(400).json({
        success: false,
        message: 'duplicate ids'
    });
}

exports.need_manager_id = function(res){
    return res.status(400).json({
        success: false,
        message: 'Manager ID required',
    });
}

exports.not_in_family_group = function(res){
    return res.status(401).json({
        success: false,
        message: 'Not a member of this family group',
    });
}

exports.cannot_remove_self = function(res){
    return res.status(401).json({
        success: false,
        message: 'You cannot remove yourself from the family group',
    });
}


exports.one_or_more_residents_not_found = function(res){
    return res.status(404).json({
        success: false,
        message: 'Database does not contain one or more listed residents',
    });
}

exports.one_or_more_EPAUs_not_found = function(res){
    return res.status(404).json({
        success: false,
        message: 'Database does not contain one or more listed EPAUs',
    });
}

exports.one_or_more_ENPAUs_not_found = function(res){
    return res.status(404).json({
        success: false,
        message: 'Database does not contain one or more listed ENPAUs',
    });
}

exports.one_or_more_not_found = function(res, type){
    return res.status(404).json({
        success: false,
        message: 'Database does not contain one or more listed ' + type + 's',
    });
}

exports.system_not_found = function(res, id){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch system admin ' + id,
    });
}

exports.video_not_found = function(res, id){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch video ' + id,
    });
}

exports.login_not_found = function(res){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch login session for user',
    })
}

exports.user_does_not_receive_notifications = function(res){
    return res.status(404).json({
        success: false,
        message: 'This user does not receive notifications',
    });
}

exports.request_not_found = function(res, requestId){
    return res.status(404).json({
        success: false,
        message: 'Database does not contain request ' + requestId,
    });
}

exports.request_not_from_manager = function(res){
    return res.status(404).json({
        success: false,
        message: 'This is not a manager request',
    });
}

exports.request_not_from_outsider = function(res){
    return res.status(404).json({
        success: false,
        message: 'This is not an outsider request',
    });
}

exports.request_not_open = function(res){
    return res.status(404).json({
        success: false,
        message: 'This request has been closed',
    });
}

exports.unknown_outsider_type = function(res){
    return res.status(404).json({
        success: false,
        message: 'Required account/profile has unknown type',
    });
}

exports.unknown_user_type = function(res){
    return res.status(400).json({
        success: false,
        message: 'Given user type is not applicable',
    });
}

exports.cannot_remove_type = function(res, type){
    return res.status(400).json({
        success: false,
        message: 'You do not have permission to remove a listed ' + type + " from this family group",
    });
}

exports.EPAU_already_invited = function(res){
    return res.status(400).json({
        success: false,
        message: 'A listed EPAU has already been invited by manager',
    });
}

exports.already_invited = function(res, type){
    return res.status(400).json({
        success: false,
        message: 'Manager has already invited a listed ' + type,
    });
}

exports.you_are_already_invited = function(res){
    return res.status(400).json({
        success: false,
        message: 'You have a pending invite from the manager to join this group',
    });
}

exports.already_requested_to_join = function(res){
    return res.status(400).json({
        success: false,
        message: 'A request to join this family group has already been sent',
    });
}

exports.already_requested_to_join_with_type = function(res, type){
    return res.status(400).json({
        success: false,
        message: 'A request to join this family group has already been sent by a ' + type,
    });
}

exports.already_joined = function(res, type){
    return res.status(400).json({
        success: false,
        message: 'A listed ' + type + ' is already in the family group',
    });
}

exports.EPAU_not_found = function(res, EPAUId){
    return res.status(404).json({
        success: false,
        message: 'Database does not contain EPAU ' + EPAUId,
    });
}

exports.ENPAU_not_in_family_group = function(res, ENPAUId){
    return res.status(404).json({
        success: false,
        message: 'Family group does not contain ENPAU ' + ENPAUId,
    });
}

exports.ENPAU_already_invited = function(res){
    return res.status(400).json({
        success: false,
        message: 'A listed ENPAU has already been invited by manager',
    });
}

exports.ENPAU_not_found = function(res, ENPAUId){
    return res.status(404).json({
        success: false,
        message: 'Database does not contain ENPAU ' + ENPAUId,
    });
}

exports.resident_not_in_family_group = function(res, residentId){
    return res.status(404).json({
        success: false,
        message: 'Family group does not contain resident ' + residentId,
    });
}

exports.resident_already_invited = function(res){
    return res.status(400).json({
        success: false,
        message: 'A listed resident has already been invited by manager',
    });
}

exports.affiliation_admin_association_failure = function(res){
    return res.status(404).json({
        success: false,
        message: 'cannot fetch associated admin / affiliation',
    });
}

exports.affiliation_staff_association_failure = function(res){
    return res.status(404).json({
        success: false,
        message: 'cannot fetch associated staff / affiliation',
    });
}

exports.resident_account_already_linked = function(res){
    return res.status(400).json({
        success: false,
        message: 'These two accounts are already linked'
    });
}

exports.linkedAccount_ids_have_duplicates = function(res){
    return res.status(400).json({
        success: false,
        message: 'Bad Request, linked_account_ids have duplicates'
    });
}

exports.group_ids_have_duplicates = function(res){
    return res.status(400).json({
        success: false,
        message: 'Bad Request, group_ids have duplicates'
    });
}

exports.linkedAccount_ids_out_of_affiliation = function(res){
    return res.status(401).json({
        success: false,
        message: "Not all linked_account_ids in request are apart of the affiliation your account is in charge of"
    });
}

exports.group_ids_out_of_affiliation = function(res){
    return res.status(401).json({
        success: false,
        message: "Not all group_ids in request are apart of the affiliation your account is in charge of"
    });
}

exports.resident_not_under_staff = function(res){
    return res.status(401).json({
        success: false,
        message: "You do not have permission over this resident"
    });
}

exports.resident_not_under_EPAU = function(res){
    return res.status(401).json({
        success: false,
        message: "You do not have permission over this resident"
    });
}



exports.invalid_type = function(res){
    return res.status(400).json({
        success: false,
        message: "Invalid user type"
    })
}

exports.unauthorized = function(res){
    return res.status(401).json({
        success: false,
        message: 'Unauthorized'
    });
}


exports.signup_requirements_are_missing = function(res){
    return res.status(400).json({
        success: false,
        message: 'One of the fields required for sign-up is missing: first name, last name, email, username, and password'
    })
}

exports.username_or_password_missing = function(res){
    return res.status(400).json({
        success: false,
        message: 'Username or Password is missing from request'
    });
}

exports.username_or_password_incorrect = function(res){
    return res.status(400).json({
        success: false,
        message: 'Username or Password is incorrect'
    });
}

exports.password_too_weak = function(res){
    return res.status(400).json({
        success: false,
        message: 'Password is too weak'
    });
}

exports.affiliation_id_missing = function(res){
    return res.status(400).json({
        success: false,
        message: 'Affiliation ID is missing from request'
    });
}

exports.staff_unauthorized_to_create_linkedAccount = function(res){
    return res.status(401).json({
        success: false,
        message: 'Unauthorized by affiliation to create caregiver account'
    });
}

exports.staff_unauthorized_to_edit_linkedAccount = function(res){
    return res.status(401).json({
        success: false,
        message: 'Unauthorized by affiliation to edit caregiver account'
    });
}

exports.staff_unauthorized_to_delete_linkedAccount = function(res){
    return res.status(401).json({
        success: false,
        message: 'Unauthorized by affiliation to delete caregiver account'
    });
}

exports.staff_unauthorized_to_edit_resident = function(res){
    return res.status(401).json({
        success: false,
        message: 'Unauthorized by affiliation to edit resident account'
    });
}

exports.staff_unauthorized_to_delete_resident = function(res){
    return res.status(401).json({
        success: false,
        message: 'Unauthorized by affiliation to delete resident account'
    });
}

exports.future_feature = function(res){
    return res.status(404).json({
        success: false,
        message: "Feature has yet to be implemented"
    })
}

exports.not_admin_of_linkedAccount = function(res, linkedAccountID){
    return res.status(401).json({
        success: false,
        message: 'This account is not authorized as the admin of linkedAccount ID: ' + linkedAccountID
    });
}

exports.not_admin_of_resident = function(res, residentID){
    return res.status(401).json({
        success: false,
        message: 'This account is not authorized as the admin of resident ID: ' + residentID
    });
}

exports.not_admin_of_affiliation = function(res, affiliationID){
    return res.status(401).json({
        success:false,
        message: 'You are not the admin of this affiliation: ' + affiliationID
    });
}

exports.general = function(res, error){
    return res.status(500).json({
        success: false,
        message: error.message
    });
}

exports.validation = function(res, error){
    let message = ''
    //console.log(error, error.errors[0].message)
    for(let i = 0; i < error.errors.length; i++){
        message += error.errors[0].message + '\n';
    }
    return res.status(400).json({
        success: false,
        message: message
    });
}

exports.linkedAccount_not_part_of_affiliation = function(res){
    return res.status(404).json({
        success: false,
        message: "linkedAccount not part of an affiliation"
    });
}

exports.resident_not_part_of_affiliation = function(res){
    return res.status(404).json({
        success: false,
        message: "resident not part of an affiliation"
    });
}

exports.accounts_not_same_affiliation = function(res){
    return res.status(401).json({
        success: false,
        message: 'These accounts are not apart of the same affiliation'
    });
}

exports.already_requested = function(res){
    return res.status(400).json({
        success: false,
        message: 'A request has already been sent'
    });
}

//affiliations--------------------------------------------------------------------------------------------------------
exports.affiliation_name_missing = function(res){
    return res.status(400).json({
        success: false,
        message: 'Affiliation name is missing'
    });
}

exports.affiliation_already_assigned = function(res){
    return res.status(400).json({
        success: false,
        message: 'This admin is already assigned affiliation'
    });
}

exports.unable_to_fetch_staffs_of_affiliation = function(res, affiliation_id){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch staff(s) of affiliation ID: ' + affiliation_id
    });
}

exports.unable_to_fetch_residents_of_affiliation = function(res, affiliation_id){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch resident(s) of affiliation ID: ' + affiliation_id
    });
}

exports.unable_to_fetch_groups_of_affiliation = function(res, affiliation_id){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch group(s) of affiliation ID: ' + affiliation_id
    });
}

exports.unable_to_fetch_linkedAccounts_of_affiliation = function(res, affiliation_id){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch linkedAccount(s) of affiliation ID: ' + affiliation_id
    });
}

//affiliation requests
exports.affiliation_request_exists = function(res,resident_id,affiliation_id){
    return res.status(400).json({
        success: false,
        message: 'An affiliation request already exists for resident '+ resident_id + ' at affiliation ' + affiliation_id
    })
}

exports.affiliation_request_does_not_exist = function(res,resident_id,affiliation_id){
    return res.status(400).json({
        success: false,
        message: 'An affiliation request does not exist for resident '+ resident_id + ' at affiliation ' + affiliation_id
    })
}


exports.fail_to_revoke_affiliation_request= function(res){
    return res.status(400).json({
        success: false,
        message: 'The affiliation request cannot be revoked because it is accepted or rejected'
    })
}
exports.affiliation_request_already_accepted= function(res,resident_id){
    return res.status(400).json({
        success: false,
        message: 'Resident '+ resident_id + '\'s affiliation request has already been accepted'
    })
}

//unit errors


exports.cannot_find_unit = function(res,unit_id){
    return res.status(400).json({
        success: false,
        message: 'Unit '+ unit_id + ' does not exist'
    })
}

exports.video_name_not_found = function(res, name){
    return res.status(404).json({
        success: false,
        message: 'Unable to fetch video name: ' + name
    });
}

//battle ship errors
exports.device_id_missing = function(res){
    return res.status(400).json({
        success: false,
        message: 'Device ID is missing'
    });
}

// general for creating an user
exports.username_email_already_exist = function (res) {
  return res.status(400).json({
    success: false,
    message: `User with the username or email already exists.`
  })
}

exports.user_not_found = function(res, userType, userId) {
  return res.status(400).json({
    success: false,
    message: `Unable to fetch ${userType} with id ${userId}`
  })
}

// Controller errors (for use in controllers with no access to res)
exports.invalid_time = function(){
    this.code = 400;
    this.message = "Invalid Time";
}

exports.unknown_data_type = function(dataType) {
    this.code = 400;
    this.message = `Bad Request, unknown requested data type: ${dataType}`;
}

/**
 * Generic item not found.
 * @param {*} itemType String compatible type of item that was not found (e.g. "your account")
 * @param {*} id The id that was given to search for (optional)
 */
exports.not_found = function(itemType, id = null){
    this.code = 404;
    this.message = `Could not find ${itemType}`;
    if (id) {
        this.message += ': ' + id
    }
}

/**
 * This returns a response object based on a controller error
 * @param {Response} res The http response object
 * @param {*} error An error object or json representing the error information (currently "code" (for http code), and "message")
 * @returns 
 */
exports.error_to_http = function(res, error) {
    if (error.code) {
        return res.status(error.code).json({
            success: false,
            message: error.message
        })
    } else {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}