import socketio from "socket.io-client";
import React, {useContext, useState} from 'react'

export const socket = socketio.connect("http://192.168.2.14:3000/", {
    // below are engine.IO options
    transports: ['websocket'],
    reconnection: true,             // whether to reconnect automatically
    reconnectionAttempts: Infinity, // number of reconnection attempts before giving up
    reconnectionDelay: 1000,        // how long to initially wait before attempting a new reconnection
    reconnectionDelayMax: 5000,     // maximum amount of time to wait between reconnection attempts. Each attempt increases the reconnection delay by 2x along with a randomization factor
    randomizationFactor: 0.5,
});

socket.onlines = []
function addFriendOnline(friend){
    console.log(16, friend)
    let alreadyOnline = false
    socket.onlines.forEach((u)=>{
        if(u.user_type && u.user_type == friend.user_type && u.id==friend.id){
            alreadyOnline = true
        }
        if(u.user_type && u.unit_type == friend.user_type && u.id==friend.id){
            alreadyOnline = true
        }
    })
    if(!alreadyOnline){
        socket.onlines.push(friend)
    }
}

function removeFriendOnline(friend){
    let alreadyOnline = false
    socket.onlines.forEach((u,i)=>{
        if(u.user_type == friend.user_type && u.id==friend.id){
            alreadyOnline = true
            socket.onlines.splice(i,1)
        }
    })
}

export var mySession;

function updateMySession(response) {
  mySession = response.user.session
  mySession.sentCallRequests = response.user.sentCallRequests
  mySession.receivedCallRequests = response.user.receivedCallRequests
}

function inCall() {
  // if (!mySession) return false;
  return mySession.personCallingId != 'null' || mySession.personCallingType != 'null'
}

socket.on('connect', () => {
    console.log(socket)
    console.log(socket.id + " has connected")
})
socket.on('disconnected', () => {
    console.log(socket.id + " has disconnected")
    socket.onlines = []
})
socket.on('reconnect', () => {
    socket.emit('authentication', { token: localStorage.getItem('token') })
    console.log(socket.id + " has reconnected")
})
socket.on('connect_error', () => {
    console.log(socket.id + " has connect_error")
})
socket.on('connect_timeout	', () => {
    console.log(socket.id + " has connect_timeout")
})
socket.on('reconnect_attempt', () => {
    console.log(socket.id + " has reconnect_attempt")
})
socket.on('reconnect_error', () => {
    console.log(socket.id + " has reconnect_error")
})
checkSocketAuthenticated()
setupInitiatorHandling()
setupReceiverHandling()

socket.on('friend_login', (friend) => {
    try {
        console.log('friend login', friend)
        addFriendOnline(friend)
    } catch (e) {
        console.log(e)
    }
})
socket.on('friend_logoff', (friend) => {
    console.log('friend logoff', friend)
    try {
        removeFriendOnline(friend)
    } catch (e) {
        console.log(e)
    }
})

function checkSocketAuthenticated(){
    if(socket.connected == false){
        console.log("Attempting token reconnection")
        socket.emit("authentication", {token:localStorage.getItem("token")})
        socket.connect()
    } else {
        setTimeout(checkSocketAuthenticated, 500)
    }
}

function setupInitiatorHandling() {
    socket.on('initiator update', ((response) => {
        console.log("initiator update", response);
        if (response.update_type === "video_streaming_initiated_send_call_request") {
            updateMySession(response)
        }
        else if (response.update_type === "video_streaming_initiated_revoke_call_request") {
            updateMySession(response)
        }
        else if (response.update_type === "video_streaming_initiated_reject_call_request") {
            updateMySession(response)
            console.log("reject")
        }
        else if (response.update_type === "video_streaming_initiated_accept_call_request") {
            updateMySession(response)
            // initiateAcceptCallRequestHandler(response)
        }
        else if (response.update_type === "video_streaming_initiated_end_call") {
            updateMySession(response)
            // history.goBack();
        }
        else if (response.update_type === "video_streaming_initiated_login") {
            updateMySession(response)
        }
        else {
            console.log(response)
            alert("Special kind of initation?")
        }
    }))
}

function setupReceiverHandling() {
    socket.on("receiver update", (response) => {
        console.log(response)
        if (response.update_type === "video_streaming_received_send_call_request") {
            updateMySession(response)
            //receiveSendCallRequestHandler(response)
        }
        else if (response.update_type === "video_streaming_received_revoke_call_request") {
            updateMySession(response)
        }
        else if (response.update_type === "video_streaming_received_reject_call_request") {
            updateMySession(response)
            // history.goBack();
        }
        else if (response.update_type === "video_streaming_received_accept_call_request") {
            updateMySession(response)
            // setInCallWith(res.friend.user_type, res.friend.userId)
            // setCallAccepted(true);
        }
        else if (response.update_type === "video_streaming_received_end_call") {
            updateMySession(response)
            // history.goBack();
        }
        else if (response.update_type === "video_streaming_received_unexpect_disconnection") {
            console.log("TRYING TO RECONNECT@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@")
            updateMySession(response)
            // history.goBack();
        }
        else {
            console.log(response)
            alert("Special kind of receival?")
        }
    })
}

const sendCallContext = React.createContext()
export function useSend() {
    return useContext(sendCallContext)
}

const revokeCallContext = React.createContext()
export function useRevoke() {
    return useContext(revokeCallContext)
}

const endCallContext = React.createContext()
export function useEnd() {
    return useContext(endCallContext)
}

export const SocketContext = React.createContext();

export function SocketProvider({children}) {
    function endCall(friend_type, friendId, userId) {
        console.log("endCall", mySession)
        if (!inCall()) return
        socket.emit('end call', {
            from_id: userId,
            from_ty: "EPAU",
            to_id: friendId,
            to_ty: friend_type,
            token: localStorage.getItem("token").split(" ")[1],
            // to_id: my_session.personCallingId,
            // to_ty: my_session.personCallingType,
        })
    }


    function revokeCallRequest(friend_type, friendId, userId) {
        console.log("revokeCallRequest", mySession)
        if (inCall()) return
        socket.emit('revoke call request', {
            from_id: userId,
            from_ty: "EPAU",
            to_id: friendId,
            to_ty: friend_type,
            token: localStorage.getItem("token").split(" ")[1],
        })
    }

    function sendCallRequest(friend_type, friendId, userId) {
        console.log("sendCallRequest", mySession)
        if (!mySession) return;
        if (inCall()) {
            throw Error("Unable to request call when you're already within a call. Please end current call before requesting another one.")
        }
        if (mySession.sentCallRequests.length != 0 && document.getElementById('streaming-video-id')) {
            throw Error("Unable to request call when you've already made a request. Please end current call before requesting another one.'")
        }
        socket.emit('send call request', {
            from_id: userId,
            from_ty: "EPAU",
            to_id: friendId,
            to_ty: friend_type,
            token: localStorage.getItem("token"),
        })

      }

    return (
        <sendCallContext.Provider value={sendCallRequest}>
            <revokeCallContext.Provider value={revokeCallRequest}>
                <endCallContext.Provider value={endCall}>
                    {children}
                </endCallContext.Provider>
            </revokeCallContext.Provider>
        </sendCallContext.Provider>
    )

}