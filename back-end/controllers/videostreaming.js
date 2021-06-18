const redis = require('../redis/connection')
const util = require('util');
const redis_hmset = util.promisify(redis.hmset).bind(redis);
const redis_hset = util.promisify(redis.hset).bind(redis);
const redis_hgetall = util.promisify(redis.hgetall).bind(redis);
const redis_exists = util.promisify(redis.exists).bind(redis);
const redis_hdel = util.promisify(redis.hdel).bind(redis);
const redis_del = util.promisify(redis.del).bind(redis);
const redis_zrange = util.promisify(redis.zrange).bind(redis);
const redis_zrem = util.promisify(redis.zrem).bind(redis);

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
            throw Error("Session does not exist")
        }else{
            await clearSession(userId, user_type)
            const r1 = await redis_del(`session_${user_type}_${userId}`)

        }
    }catch(e){
        throw e
    }


    // redis.hmget(`${user_type}_${userId}`,['userId', 'user_type','inCall'],function(err, object){
    //     console.log(object,err)
    // })
}
/*  Removes your sent call request from other people's received call request set and removes your received from other people's sent
 resets your personcalling id and person calling type to null and updates last seen */
async function clearSession(userId, user_type){
    try {
        const session = await redis_hgetall(`session_${user_type}_${userId}`)
        if (!session) {
            throw Error(`Unable to fetch UserID: ${userId}`)
        }
        await redis_hset([`session_${user_type}_${userId}`, "socketId", 'null'])
        // If already in a call remove from the call
        if(session.personCallingId !="null" && session.personCallingType != "null"){
            const personCallingSession = await redis_hgetall(`session_${session.personCallingType}_${session.personCallingId}`)
            if (!personCallingSession) {
                throw Error(`Unable to fetch person calling UserID: ${session.personCallingId}. Memory is corrupt. Please consult the team.`)
            }
            if(personCallingSession.personCallingType == user_type && personCallingSession.personCallingId == userId){
                //set fields to reflect call status //skip socketID for now
                let requests = [];

                //requestor side
                requests.push(redis_hset([`session_${user_type}_${userId}`, "last_seen", Date.now()]));
                requests.push(redis_hset([`session_${user_type}_${userId}`, "inCall", "false"]));
                requests.push(redis_hset([`session_${user_type}_${userId}`, "personCallingId", 'null']));
                requests.push(redis_hset([`session_${user_type}_${userId}`, "personCallingType", 'null']));

                //receiver side
                requests.push(redis_hset([`session_${session.personCallingType}_${session.personCallingId}`, "last_seen", Date.now()]));
                requests.push(redis_hset([`session_${session.personCallingType}_${session.personCallingId}`, "inCall", "false"]));
                requests.push(redis_hset([`session_${session.personCallingType}_${session.personCallingId}`, "personCallingId", 'null']));
                requests.push(redis_hset([`session_${session.personCallingType}_${session.personCallingId}`, "personCallingType", 'null']));
                await Promise.all(requests)
            }else{
                throw Error("Memory is corrupt. Please contact the team.")
            }
        }
        // find if they have any call requests and remove them
        let promises = []
        console.log("sentcallrequests removing")
        const sent_call_requests = await redis_zrange(`sent_call_requests_${user_type}_${userId}`,0,-1)
        sent_call_requests.forEach(cr=>{
            console.log(cr)
            promises.push(redis_zrem(`received_call_requests_${cr}`,`${user_type}_${userId}`))
        })
        console.log("receivedcallrequests removing")
        const received_call_requests = await redis_zrange(`received_call_requests_${user_type}_${userId}`,0,-1)
        received_call_requests.forEach(cr=>{
            console.log(cr)
            promises.push(redis_zrem(`sent_call_requests_${cr}`,`${user_type}_${userId}`))
        })
        await Promise.all(promises)
        await redis_del(`received_call_requests_${user_type}_${userId}`)
        await redis_del(`sent_call_requests_${user_type}_${userId}`)
    } catch (e) {
        console.log(e)
        throw e
    }
}
exports.clearSession = clearSession
