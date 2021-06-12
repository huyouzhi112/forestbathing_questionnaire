"use strict";

const helper = require('../functions/helper');

exports.logout = async function(req, res, DB) {
    let ip = (req.connection.socket ? req.connection.socket.remoteAddress : null);
    console.log("IP ADDRESS: ", req.headers['x-forwarded-for'],"<")
    console.log("IP ADDRESS: ", req.connection.remoteAddress ,"<")
    console.log("IP ADDRESS: ",  req.socket.remoteAddress ,"<")
    console.log("IP ADDRESS: ", ip ,"<")
    

    if (!req.body.id) {
        return res.status(400).json({
            success: false,
            message: 'User ID is missing from request'
        });
    }

    try {
        let user;
       
        user =await DB.findOne({where:{id:req.body.id} 
            ,attributes:{exclude:['createdAt', 'updatedAt']}});

        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'You are not logged in' //determine if there is a better output message
            });
        }

        return res.status(200).json({
            success: true,
            message: "Logout successful"
        });
        
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}