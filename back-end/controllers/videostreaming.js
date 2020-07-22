const redis = require('../redis/connection')
const util = require('util');
const redis_hmset = util.promisify(redis.hmset).bind(redis);
const redis_hgetall = util.promisify(redis.hgetall).bind(redis);
const redis_exists = util.promisify(redis.exists).bind(redis);
const redis_hdel = util.promisify(redis.hdel).bind(redis);
const redis_del = util.promisify(redis.del).bind(redis);


const videoStreamKeys = ['userId','user_type','isOnline','inCall','personCallingId','personCallingType','start_time','socketId']
// Called when account is made, or system start up
exports.startSession = async function(userId, user_type){
    try{
        const session = await redis_exists(`session_${user_type}_${userId}`)
        if(session){
            console.log("Session Exists for " + userId)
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

// Only called upon deactivation of account
exports.removeSession = async function(userId, user_type){
    try{
        const session = await redis_exists(`session_${user_type}_${userId}`)
        if(!session){
            console.log(userId,user_type)
            throw Error("Session does not exist")
        }else{
            const r1 = await redis_del(`session_${user_type}_${userId}`)
            const r2 = await redis_del(`call_requests_${user_type}_${userId}`)
            console.log(r1,r2)
        }
    }catch(e){
        throw e
    }


    // redis.hmget(`${user_type}_${userId}`,['userId', 'user_type','inCall'],function(err, object){
    //     console.log(object,err)
    // })
}
