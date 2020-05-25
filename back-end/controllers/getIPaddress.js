"use strict";

exports.getIp =  function(req) {
    try{
        let ip_address = req.headers['x-forwarded-for'] || 
        req.connection.remoteAddress || 
        req.socket.remoteAddress ||
        (req.connection.socket ? req.connection.socket.remoteAddress : null);
        let ip = (req.connection.socket ? req.connection.socket.remoteAddress : null);
        // console.log("IP ADDRESS: ", req.headers['x-forwarded-for'],"<")
        // console.log("IP ADDRESS: ", req.connection.remoteAddress ,"<")
        // console.log("IP ADDRESS: ",  req.socket.remoteAddress ,"<")
        // console.log("IP ADDRESS: ", ip ,"<")
        let final = ""
        if(req.headers['x-forwarded-for']){
            final = final + req.headers['x-forwarded-for']
        }
        if( req.connection.remoteAddress ){
            final = final +  req.connection.remoteAddress 
        }
        if(req.socket.remoteAddress){
            final = final + req.socket.remoteAddress
        }
        if(req.connection.socket){
            if(req.connection.socket.remoteAddress){
                final = final + req.connection.socket.remoteAddress
            }
        }
        console.log('final',final)
        return final; 
    }catch(err){
        console.log(err)
    }



}