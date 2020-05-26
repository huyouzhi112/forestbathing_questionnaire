"use strict";

const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')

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

exports.checkPersonIsUnderAdmin = async function (req, res, personAffiliationId, adminID) {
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
