"use strict";

const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const global = require('../controllers/globals')
module.exports = async (req, res, next) => {
    try {
        if (req.userData.user_type === global.system) {

        } else if (req.userData.user_type === global.admin) {
                const you = await AdminSQL.findByPk(req.userData.userID)
                if(!you){
                    return res.status(400).json({
                        success:false,
                        error:"Your account does not exist"
                    })
                }
                if(you.affiliationId != req.params.affiliation_id){
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized',
                        message: 'This account is not authorized as the admin of affiliation ID: ' + req.params.affiliation_id
                    });
                }
    
              
        } else if (req.userData.user_type === global.staff) {
                const you = await StaffSQL.findByPk(req.userData.userID)
                if(you.affiliationId != req.params.affiliation_id){
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized',
                        message: 'This account is not authorized as the staff of affiliation ID: ' + req.params.affiliation_id
                    });
                }
    
          
        }else {
            return res.status(401).json({
                success: false,
                error: 'Unauthorized'
            });
        }
        next();
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
