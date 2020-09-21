"use strict";

const crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../middleware/check-auth');
const global = require("../controllers/globals")
// Connect to database
// const AdminDB = require('../models/user_models/admin');
// const ResearcherDB = require('../models/user_models/researcher')
// const AffiliationDB = require('../models/affiliation');
const helper = require('../functions/helper')
function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }
const videoStreamingController = require('./videostreaming')
exports.login = async function(req, res, DB) {
    let ip = (req.connection.socket ? req.connection.socket.remoteAddress : null);
    console.log("IP ADDRESS: ", req.headers['x-forwarded-for'],"<")
    console.log("IP ADDRESS: ", req.connection.remoteAddress ,"<")
    console.log("IP ADDRESS: ",  req.socket.remoteAddress ,"<")
    console.log("IP ADDRESS: ", ip ,"<")
    

    if (!req.body.username || !req.body.password) {
        return res.status(400).json({
            success: false,
            error: 'Username/Email or Password is missing from request'
        });
    }

    try {
        let user
        if(!req.body.username.toString().includes('@')){
             user = await DB.findOne({where:{username: req.body.username}
                ,attributes:{exclude:['createdAt', 'updatedAt']}});

        }else{
            user =await DB.findOne({where:{email:req.body.username}
                ,attributes:{exclude:['createdAt', 'updatedAt']}});

        }
        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'Username/Email and password do not match'
            });
        }
        if (!helper.checkPassword(user, req.body.password)) {
            return res.status(401).json({
                success: false,
                error: 'Username/Email and password do not match'
            });
        } else {
            // Setup cookie and session for this user
            let user_type = user.constructor.tableName.toLowerCase();
            if(user_type=="eps"){
                user_type = global.EP
            }else if(user_type=="epaus"){
                user_type = global.EPAU
            }else if(user_type=="enpaus"){
                user_type = global.ENPAU
            }else if(user_type=="residents"){
                user_type = global.resident
            }else if(user_type=="admins"){
                user_type = global.admin
            }else if(user_type=="staffs"){
                user_type = global.staff
            }else if(user_type=="systems"){
                user_type = global.system
            }else if(user_type=="centiver_peoples"){
                user_type = global.centivizer_people
            }else if(user_type=="cognitiveresearchers"){
                user_type = global.researcher
            }else{
                console.log(user_type)
                throw Error("Invalid user type for login")
            }
            const token = jwt.sign(
                { email: user.email, userId: user.id, user_type:user_type },
                process.env.JWT_KEY,
                { expiresIn: "100h" }
            );
            console.log(token)
            user['salt' ] =''
            user['saltedHash'] =''


            return res.status(200).json({
                success: true,
                token: token,
                expiresIn: 60*60*100,
                user:user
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