const redis = require('redis')
const AdminSQL = require('../sql/src/models/long_term_care_models/admin');
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation');
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident');
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user');
const StaffSQL = require('../sql/src/models/long_term_care_models/staff');
const CentivizerPeopleSQL = require('../sql/src/models/centivizerpeople');
const ENPAUSQL = require('../sql/src/models/external_non_paying_autonomous_user');
const UnitSQL = require("../sql/src/models/physical_unit_manager");
const util = require('util');

let client = redis.createClient( {
    port: process.env.REDIS_PORT,               // replace with your port
    host: process.env.REDIS_HOST        // replace with your hostanme or IP address
    //host: '127.0.0.1',        // replace with your hostanme or IP address
    //password: process.env.REDIS_PASS,    // replace with your password
    //  // optional, if using SSL
    // // use `fs.readFile[Sync]` or another method to bring these values in
    // tls       : {
    //   key  : stringValueOfKeyFile,  
    //   cert : stringValueOfCertFile,
    //   ca   : [ stringValueOfCaCertFile ]
    // }
} );
  

const redis_hmset = util.promisify(client.hmset).bind(client);
const redis_hgetall = util.promisify(client.hgetall).bind(client);
const redis_exists = util.promisify(client.exists).bind(client);
const redis_hdel = util.promisify(client.hdel).bind(client);
const redis_del = util.promisify(client.del).bind(client);
client.on('connect',async function() {
    try{
        console.log('Redis client connected');
        // Create session for everyone at the beginning
        const epaus = await EPAUSQL.findAll()
        const residents = await ResidentSQL.findAll()
				const enpaus = await ENPAUSQL.findAll();
				await UnitSQL.sync({ alter: true });
				const units = await UnitSQL.findAll();
        const centivizerPeoples = await CentivizerPeopleSQL.findAll()
        epaus.forEach((e) => {
          startSession(e.id, e.user_type);
        });
        residents.forEach((e)=>{
            startSession(e.id,e.user_type)
        })
        enpaus.forEach((e)=>{
            startSession(e.id,e.user_type)
        })
        centivizerPeoples.forEach((e) => {
          startSession(e.id, e.user_type);
        });
			units.forEach((e) => {
        // console.log("creating unit session for " + e.id);
        startSession(e.id, "unit");
      });
    }catch(e){
        console.log(e)
    }
   
});
client.on('error', function (err) {
    console.log('Something went wrong ' + err);
});

// Called when account is made, or system start up
async export function startSession(userId, user_type){
    try{
        const session = await redis_exists(`session_${user_type}_${userId}`)
        if(session){
            console.log("Session Exists for " + userId)
            // 24 hours
            if(session.last_seen> Date.now()-1000*60*60*24){
                await redis_hmset(`session_${user_type}_${userId}`,
                {
                    userId:userId,
                    user_type:user_type, 
                    inCall:'false',
                    personCallingId:'null',
                    personCallingType:'null',
                    start_time:Date.now(),
                    last_seen:Date.now(),
                    socketId:"null"
                })
            }

        }else{
            await redis_hmset(`session_${user_type}_${userId}`,
            {
                userId:userId,
                user_type:user_type, 
                inCall:'false',
                personCallingId:'null',
                personCallingType:'null',
                start_time:Date.now(),
                last_seen:Date.now(),
                socketId:"null"
            })
        }

    }catch(e){
        throw e
    }


    // redis.hmget(`${user_type}_${userId}`,['userId', 'user_type','inCall'],function(err, object){
    //     console.log(object,err)
    // })
}


module.exports = client;
