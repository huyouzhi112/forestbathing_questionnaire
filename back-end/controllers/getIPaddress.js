exports.getIp = async function(req) {
    try{
        let ip_address = req.headers['x-forwarded-for'] || 
        req.connection.remoteAddress || 
        req.socket.remoteAddress ||
        (req.connection.socket ? req.connection.socket.remoteAddress : null);
        let ip = (req.connection.socket ? req.connection.socket.remoteAddress : null);
        console.log("IP ADDRESS: ", req.headers['x-forwarded-for'],"<")
        console.log("IP ADDRESS: ", req.connection.remoteAddress ,"<")
        console.log("IP ADDRESS: ",  req.socket.remoteAddress ,"<")
        console.log("IP ADDRESS: ", ip ,"<")
        return JSON.stringify(ip_address); 
    }catch(err){
        console.log(err)
    }



}