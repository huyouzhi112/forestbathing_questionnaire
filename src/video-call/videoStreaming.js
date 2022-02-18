
import React, { Component, useState, useEffect } from "react";
import {emptyOnlineList, createSecondVideo, openVideoCallScreen} from "video-call.js"
// let socket = io("https://stream.braintagger.com:3000/", {
let socket = io("http://localhost:3000/", {
    // below are engine.IO options
    transports: ['websocket'],
    reconnection: true,             // whether to reconnect automatically
    reconnectionAttempts: Infinity, // number of reconnection attempts before giving up
    reconnectionDelay: 1000,        // how long to initially wait before attempting a new reconnection
    reconnectionDelayMax: 5000,     // maximum amount of time to wait between reconnection attempts. Each attempt increases the reconnection delay by 2x along with a randomization factor
    randomizationFactor: 0.5,
})
// $(document).ready(function () {
    if (localStorage.getItem('token')) {
        socket.on('connect', () => {
            console.log(socket.id + " has connected")

        })
        socket.on('disconnected', () => {
            emptyOnlineList()
            console.log(socket.id + " has disconnected")
        })
        socket.on('reconnect', () => {
            socket.emit('authentication', { token: token })
            console.log(socket.id + " has reconnected")
        })
        socket.on('connect_error', () => {
            emptyOnlineList()
            console.log(socket.id + " has connect_error")
        })
        socket.on('connect_timeout	', () => {
            emptyOnlineList()
            console.log(socket.id + " has connect_timeout")
        })
        socket.on('reconnect_attempt', () => {
            console.log(socket.id + " has reconnect_attempt")
        })
        socket.on('reconnect_error', () => {
            emptyOnlineList()
            console.log(socket.id + " has reconnect_error")
        })
        // socket.on('ping',()=>{
        //     console.log(socket.id + " has ping")
        // })
        // socket.on('pong',()=>{
        //     console.log(socket.id + " has pong")
        // })
        // socket.emit('postAuthenticate',{token:token})

        // socket.on('friends_online', (friends_online) => {
        //     // socket.emit('Login', { section: video_stream_user_type, userID: video_stream_user_id })
        //     console.log("friends_online", friends_online);
        //     friends_online.onlineContacts.forEach((f) => {
        //         try {
        //             addFriendOnline(f)
        //         } catch (e) {
        //             console.log(e)
        //         }
        //     })
        // })

        // socket.on('receive_notification', (notification) => {
        //     displayMessageOnNotificationModal(notification.message, () => { selectedPersonToVideoCall = { id: notification.senderId, user_type: notification.senderType }; startVideoCall(); }, () => { selectedPersonToVideoCall = null })
        //     appendNotification(notification)
        // })
        // socket.on('friend_login', (friend) => {
        //     try {
        //         console.log('friend login', friend)
        //         addFriendOnline(friend)
        //     } catch (e) {
        //         console.log(e)
        //     }
        // })
        // socket.on('friend_logoff', (friend) => {
        //     console.log('friend logoff', friend)
        //     try {
        //         removeFriendOnline(friend)
        //     } catch (e) {
        //         console.log(e)
        //     }
        // })
        // console.log("Called authentication with: ", token)
        checkSocketAuthenticated()
    }
// })


let my_session

let video_stream_user_type = localStorage.getItem('user_type')
let video_stream_user_id = localStorage.getItem('_id')

function updateMySession(response) {
    my_session = response.user.session
    my_session.sentCallRequests = response.user.sentCallRequests
    my_session.receivedCallRequests = response.user.receivedCallRequests
}
function setupErrorHandling(
    failedToSendCallRequestHandler,
    failedToRevokeCallRequestHandler,
    failedToRejectCallRequestHandler,
    failedToAcceptCallRequestHandler,
    failedToEndCallHandler,
    criticalErrorHandler,
) {
    socket.on('error', ((error) => {
        if (error.error_type == global.video_streaming_error_failedToSendCallRequest) {
            failedToSendCallRequestHandler(error)
        }
        else if (error.error_type == global.video_streaming_error_failedToRevokeCallRequest) {
            failedToRevokeCallRequestHandler(error)
        }
        else if (error.error_type == global.video_streaming_error_failedToRejectCallRequest) {
            failedToRejectCallRequestHandler(error)
        }
        else if (error.error_type == global.video_streaming_error_failedToAcceptCallRequest) {
            failedToAcceptCallRequestHandler(error)
        }
        else if (error.error_type == global.video_streaming_error_failedToEndCall) {
            failedToEndCallHandler(error)
        }
        else if (error.error_type == global.video_streaming_error_critical) {
            criticalErrorHandler(error)
        }
        else {
            console.log(error)
            alert("Special kind of error?" + JSON.stringify(error))
            alert(error)
        }
    }))
}
function setupInitiatorHandling(
    initiateSendCallRequestHandler,
    initiateRevokeCallRequestHandler,
    initiateRejectCallRequestHandler,
    initiateAcceptCallRequestHandler,
    initiateEndCallHandler,
) {
    socket.on('initiator update', ((response) => {
        console.log("initiator update", response);
        if (response.update_type == global.video_streaming_initiated_send_call_request) {
            updateMySession(response)
            initiateSendCallRequestHandler(response)
        }
        else if (response.update_type == global.video_streaming_initiated_revoke_call_request) {
            updateMySession(response)
            initiateRevokeCallRequestHandler(response)
        }
        else if (response.update_type == global.video_streaming_initiated_reject_call_request) {
            updateMySession(response)
            initiateRejectCallRequestHandler(response)
        }
        else if (response.update_type == global.video_streaming_initiated_accept_call_request) {
            updateMySession(response)
            initiateAcceptCallRequestHandler(response)
        }
        else if (response.update_type == global.video_streaming_initiated_end_call) {
            updateMySession(response)
            initiateEndCallHandler(response)
        }
        else if (response.update_type == global.video_streaming_initiated_login) {
            updateMySession(response)
        }
        else {
            console.log(response)
            alert("Special kind of initation?")
        }
    }))
}
/* response ={
    update_type:"",
    friend:{
        id:
        user_type:
    }
    user:{        
        id:
        user_type:
        received_call_requests:[{},{}]
    }
} */
function setupReceiverHandling(
    receiveSendCallRequestHandler,
    receiveRevokeCallRequestHandler,
    receiveRejectCallRequestHandler,
    receiveAcceptCallRequestHandler,
    receiveEndCallHandler,
) {
    socket.on("receiver update", (response) => {
        console.log(response)
        if (response.update_type == global.video_streaming_received_send_call_request) {
            updateMySession(response)
            receiveSendCallRequestHandler(response)
        }
        else if (response.update_type == global.video_streaming_received_revoke_call_request) {
            updateMySession(response)
            receiveRevokeCallRequestHandler(response)
        }
        else if (response.update_type == global.video_streaming_received_reject_call_request) {
            updateMySession(response)
            receiveRejectCallRequestHandler(response)
        }
        else if (response.update_type == global.video_streaming_received_accept_call_request) {
            updateMySession(response)
            receiveAcceptCallRequestHandler(response)
        }
        else if (response.update_type == global.video_streaming_received_end_call) {
            updateMySession(response)
            receiveEndCallHandler(response)
        }
        else if (response.update_type == global.video_streaming_received_unexpect_disconnection) {
            console.log("TRYING TO RECONNECT@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@")
            updateMySession(response)
            receiveEndCallHandler(response)
        }
        else {
            console.log(response)
            alert("Special kind of receival?")
        }
    })
}
// make call request twice to same person, on second one
export function sendCallRequest(friend_type, friendId) {
    console.log(my_session)
    if (checkIfInCall()) {
        throw Error("Unable to request call when you're already within a call. Please end current call before requesting another one.")
    }
    if (my_session.sentCallRequests.length != 0 && document.getElementById('streaming-video-id')) {
        throw Error("Unable to request call when you've already made a request. Please end current call before requesting another one.'")
    }
    socket.emit('send call request', {
        from_id: video_stream_user_id,
        from_ty: video_stream_user_type,
        to_id: friendId,
        to_ty: friend_type,
        token: localStorage.getItem("token"),
    })
}

export function acceptCallRequest(friend_type, friendId) {
    if (checkIfInCall()) {
        console.log(my_session)
        throw Error("Unable to request call when you're already within a call. Please end current call before requesting another one.")
    }
    socket.emit('accept call request', {
        from_id: video_stream_user_id,
        from_ty: video_stream_user_type,
        to_id: friendId,
        to_ty: friend_type,
        token: localStorage.getItem("token"),
    })
}

export function revokeCallRequest(friend_type, friendId) {
    socket.emit('revoke call request', {
        from_id: video_stream_user_id,
        from_ty: video_stream_user_type,
        to_id: friendId,
        to_ty: friend_type,
        token: localStorage.getItem("token").split(" ")[1],
    })
}

export function rejectCallRequest(friend_type, friendId) {
    socket.emit('reject call request', {
        from_id: video_stream_user_id,
        from_ty: video_stream_user_type,
        to_id: friendId,
        to_ty: friend_type,
        token: localStorage.getItem("token").split(" ")[1],
    })
}

export function endCall(friend_type, friendId) {
    if (checkIfInCall()) {
        document.getElementById('streaming-video-id').srcObject.getTracks().forEach((t) => {
            t.stop()
        })
        socket.emit('end call', {
            from_id: video_stream_user_id,
            from_ty: video_stream_user_type,
            to_id: friendId,
            to_ty: friend_type,
            token: localStorage.getItem("token").split(" ")[1],
            // to_id: my_session.personCallingId,
            // to_ty: my_session.personCallingType,
        })
    } else {
        console.log("you're not in a call")
    }
}
export function checkIfInCall() {
    console.log(my_session)
    if (my_session.personCallingId != 'null' || my_session.personCallingType != 'null') {
        return true
    }
    return false
}

/* SIMPLE PEER CONNECTIONS */
let client = {}
function addStreamToSimplePeer(stream) {
    client.peer.addStream(stream)
}
//used to initialize a peer
function InitPeer(type) {
    console.log("INIT PEER")
    console.log(document.getElementById('streaming-video-id'))
    let peer = new SimplePeer({
        initiator: (type == 'init') ? true : false, stream: document.getElementById('streaming-video-id').srcObject, trickle: false, iceTransportPolicy: 'relay',
        config: {
            iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478?transport=udp' }, {
                urls: "turn:turn.braintagger.com:3478",
                username: "System",
                credential: "Pass1@"
            }]
        }
    }) // if type is true true then we send request, else we wait
    peer.on('stream', function (stream) {
        // when we get stream from other user we will create another video
        console.log("MAKE A NEW VIDEO")
        createSecondVideo(stream)
        openVideoCallScreen()
    })
    peer.on('close', function () {
        RemovePeer()
        peer.destroy()
    })
    peer.on('data', function (data) {
        console.log("INIT PEER DATA")
        let decodedData = new TextDecoder('utf-8').decode(data)
        let peervideo = document.querySelector('#peerVideo')
        peervideo.style.filter = decodedData
    })

    peer.on('error', err => {
        console.log('ERROR DETECTED', err)

    })
    return peer
}

//for peer of type init
function MakePeer() {
    console.log("MAKE PEER")
    client.gotAnswer = false
    let peer = InitPeer('init')
    peer.on('signal', function (data) {
        console.log("makepeer signal")
        if (!client.gotAnswer) {
            data.token = localStorage.getItem("token").split(" ")[1];
            socket.emit('Offer', data)
        }
    })
    client.peer = peer
    // if(document.getElementById('streaming-video-id')){
    //     console.log('adding stream')
    //     addStreamToSimplePeer(document.getElementById('streaming-video-id').srcObject)
    // }
}

//for peer of type not init
function FrontAnswer(offer) {
    console.log("FRONT ANSWER")

    let peer = InitPeer('notInit')
    peer.on('signal', (data) => {
        console.log("frontanswer signal")
        data.token = localStorage.getItem("token").split(" ")[1];
        socket.emit('Answer', data)
    })
    peer.signal(offer)
    client.peer = peer
    // if(document.getElementById('streaming-video-id')){
    //     console.log('adding stream')
    //     addStreamToSimplePeer(document.getElementById('streaming-video-id').srcObject)
    // }
}

function SignalAnswer(answer) {
    console.log("Signal ANSWER")
    client.gotAnswer = true
    let peer = client.peer
    peer.signal(answer)
}

function SessionActive() {
    console.log("SESSION ACTIVE")
    document.write('Session Active. Please come back later')
}

function RemovePeer() {
    console.log("REMOVE PEER")
    // document.getElementById("peerVideo").remove();
    // document.getElementById("muteText").remove();
    if (client.peer) {
        client.peer.destroy()
    }
}
socket.on('BackOffer', FrontAnswer)
socket.on('BackAnswer', SignalAnswer)
socket.on('SessionActive', SessionActive)
socket.on('CreatePeer', MakePeer)
socket.on('RemovePeer', RemovePeer)
// socket.on('profInfo', ProfileInfo)
// SERVER
/* client.on('send call', function(data, successCallback, errorCallback){
    const response = await makeCallToDatabase(data.to_ty)
    if(!response.status.ok){
        socket.emit('error',{error_type:"Failed Call request", error_message:"Message"})
        // errorCallback(response.message);
        return
    }
    // successCallback("Good call")
    socket.emit('receive call', )
    console.log(data);



}); */