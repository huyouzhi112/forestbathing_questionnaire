"use strict";

// Connect to database
// const AdminDB = require('../models/user_models/admin');
// const ResearcherDB = require('../models/user_models/researcher')
// const AffiliationDB = require('../models/affiliation');
const helper = require('../functions/helper')
exports.change_password = async function(userId, current_password, new_password, res, DB) {
    if (!current_password||!new_password) {
        return res.status(400).json({
            success: false,
            message: 'Password(s) is missing from request'
        });
    }
    if(current_password===new_password){
        return res.status(400).json({
            success:false,
            message:'Current Password is same as new password '
        })
    }
    const strongRegex= new RegExp(process.env.STRONG_REGEX);
    if(!strongRegex.test(new_password)){
        console.log('fail regex test')
        return res.status(400).json({
            success: false,
            message: 'New password is not strong enough'
        });
    }
    try {
        const user = await DB.findByPk(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User missing from database'
            });
        }
        if (!helper.checkPassword(user, current_password)) {
            return res.status(401).json({
                success: false,
                message: 'Username and password do not match'
            });
        } else {
            // Change password here
            let newUser = helper.encryptUserPassword(new_password);

            await user.update({salt:newUser.salt,saltedHash:newUser.saltedHash})

            return res.status(200).json({
              success:true,
              message:"Password successfully updated"
            });
        }
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}