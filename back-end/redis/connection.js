const redis = require('redis')
/* Values are hard-coded for this example, it's usually best to bring these in via file or environment variable for production */
let client = redis.createClient(/* {
    port: 6379,               // replace with your port
    host: '127.0.0.1',        // replace with your hostanme or IP address
    password: process.env.REDIS_PASS,    // replace with your password
    //  // optional, if using SSL
    // // use `fs.readFile[Sync]` or another method to bring these values in
    // tls       : {
    //   key  : stringValueOfKeyFile,  
    //   cert : stringValueOfCertFile,
    //   ca   : [ stringValueOfCaCertFile ]
    // }
} */);
client.on('connect', function() {
    console.log('Redis client connected');
});
client.on('error', function (err) {
    console.log('Something went wrong ' + err);
});
module.exports = client;
