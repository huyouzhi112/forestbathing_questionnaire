const redis = require('../redis/connection')
const util = require('util');
const redis_hmset = util.promisify(redis.hmset).bind(redis);
const redis_hmget = util.promisify(redis.hmget).bind(redis);
const redis_exists = util.promisify(redis.exists).bind(redis);


const videoStreamKeys = ['userId','user_type','isOnline','inCall','personCallingId','personCallingType','start_time','socketId']
exports.startSession = async function(userId, user_type,socketId){
    try{
        const session = await redis_exists(`$session_{user_type}_${userId}`)
        if(session){
    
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
                socketId:socketId||"null"
            })
        }
    }catch(e){
        throw e
    }


    // redis.hmget(`${user_type}_${userId}`,['userId', 'user_type','inCall'],function(err, object){
    //     console.log(object,err)
    // })
}
