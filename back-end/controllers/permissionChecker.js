"use strict";

const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const SystemSQL = require('../sql/src/models/long_term_care_models/system')
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user')

const errors_list = require('./errors');
const globals = require('./globals');
/*
    
*/
exports.checkResidentIsLinkedToCaregiver = async function (req, res, residentID, linkedAccountID) {
    // Verify if person requesting is caregiver of resident
    const caregiver = await LinkedAccountSQL.findByPk(linkedAccountID)
    if (!caregiver) {
        return res.status(404).json({
            success: false,
            error: 'Unable to fetch your account ID: ' + linkedAccountID
        });
    }
    let verified = false
    const cl = await caregiver.getResidents()
    cl.forEach((r) => {
        if (r.id == residentID) {
            verified = true
        }
    })
    if (!verified) {
        return res.status(401).json({
            success: false,
            error: 'Unauthorized'
        });
    }
}

let checkPersonIsUnderAdmin = async function (req, res, personAffiliationId, adminID) {
    // Verify if resident is in the affiliation that admin is in control of
    const admin = await AdminSQL.findByPk(adminID)
    if (!admin) {
        return res.status(404).json({
            success: false,
            error: 'Unable to fetch account ID: ' + adminID
        });
    }
    if (admin.affiliationId != personAffiliationId) {
        return res.status(401).json({
            success: false,
            error: 'Unauthorized'
        });
    }
} 
exports.checkPersonIsUnderAdmin = checkPersonIsUnderAdmin;

let checkResidentIsUnderStaff = async function(req, res, resident_obj, personAffiliationId, staffID){
    // Verify resident and staff belong to same affiliation
    const staff = await StaffSQL.findByPk(staffID);
    if(!staff){ return errors_list.staff_not_found(res, staffID);}
    if(staff.affiliationId != personAffiliationId){ return errors_list.accounts_not_same_affiliation(res);}

    // get the affiliation
    const affiliation = await AffiliationSQL.findByPk(personAffiliationId);
    if(!affiliation){ return errors_list.affiliation_not_found(res, personAffiliationId);}
    if(affiliation.permission_staff_only_view_groups_and_residents_apart_of){
        // check if there are groups in common
        let staff_groups = await staff.getGroups();
        let resident_groups = await resident_obj.getGroups();

        let found = false;
        for(let i = 0; i < staff_groups.length; i++){
            for(let j = 0; j < resident_groups.length; i++){
                if(staff_groups[i].id === resident_groups[j].id){
                    found = true;
                    break;
                }
            }
            if(found){ break;}
        }

        if(!found){ return errors_list.resident_not_under_staff(res);}
    }
}
exports.checkResidentIsUnderStaff = checkResidentIsUnderStaff;

let checkResidentIsUnderEPAU = async function(req, res, resident_obj, EPAU_id){
    let user = await EPAUSQL.findByPk(req.userData.userID);
    if(!user){
        return errors_list.EPAU_not_found(res, req.userData.userID);
    }

    if(resident_obj.ResidentControllerId !== EPAU_id){
        return errors_list.resident_not_under_EPAU(res);
    }
}
exports.checkResidentIsUnderEPAU = checkResidentIsUnderEPAU;

exports.permissionErrorOverResident = async function(req, res, resident_obj, user_type, userId){
    if(user_type === globals.system){
        let user = await SystemSQL.findByPk(userId);
        if(!user){
            return errors_list.system_not_found(res, userId);
        }
        return;
    }

    if(user_type === globals.EPAU){
        return checkResidentIsUnderEPAU(req, res, resident_obj, userId);
    }

    if(user_type === globals.admin){
        return checkPersonIsUnderAdmin(req, res, resident_obj.affiliationId, userId);
    }

    if(user_type === globals.staff){
        return checkResidentIsUnderStaff(req, res, resident_obj, resident_obj.affiliationId, userId);
    }
}