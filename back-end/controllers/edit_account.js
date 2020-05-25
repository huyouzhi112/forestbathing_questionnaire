"use strict";

// Connect to database
// const AdminDB = require('../models/user_models/admin');
// const ResearcherDB = require('../models/user_models/researcher')
// const AffiliationDB = require('../models/affiliation');
const helper = require('../functions/helper')
exports.change_password = async function(req, res, DB) {
    if (!req.body.current_password||!req.body.new_password) {
        return res.status(400).json({
            success: false,
            error: 'Password(s) is missing from request'
        });
    }
    if(req.body.current_password===req.body.new_password){
        return res.status(400).json({
            success:false,
            error:'Current Password is same as new password '
        })
    }
    const strongRegex= new RegExp(process.env.STRONG_REGEX);
    if(!strongRegex.test(req.body.new_password)){
        console.log('fail regex test')
        return res.status(400).json({
            success: false,
            error: 'New password is not strong enough'
        });
    }
    try {
        const user = await DB.findById(req.userData.userID);
        console.log(DB.modelName)
        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User missing from database'
            });
        }
        if (!helper.checkPassword(user, req.body.current_password)) {
            return res.status(401).json({
                success: false,
                error: 'Username and password do not match'
            });
        } else {
            // Change password here
            newUser = helper.encryptUserPassword(req.body.new_password);

            await DB.findByIdAndUpdate(user._id,{salt:newUser.salt})
            await DB.findByIdAndUpdate(user._id,{saltedHash:newUser.saltedHash})

            // user.salt=newUser.salt;
            // user.saltedHash=newUser.saltedHash;
            // await user.save();
            return res.status(200).json({
              success:true,
              message:"Password successfully updated"
            });
        }
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
}