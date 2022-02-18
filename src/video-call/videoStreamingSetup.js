
import React, { Component, useState, useEffect } from "react";
let friends = []
// $(document).ready(async function () {
    // let res = await getSpecific(localStorage.getItem('user_type'), localStorage.getItem('_id'));
    // let final = []
    // final = final.concat(res.friends)
    // res.residentProfiles.forEach((r)=>{
    //     final.push({friend:r})
    // })
    // final.forEach((f)=>{
    //     if(f.friend){
    //         friends.push(f)
    //     }
    // })
    // friends.sort()
// })
function findFriend(friend_type, friend_id) {
    return friends.find((f) => {
        if (f.friend.id == friend_id && f.friend.user_type == friend_type) {
            return f
        }
    })
}
///ERROR
function resetStates(){
    setInCallWith(null,null)
    setSentCallRequestTo(null,null)
    selectedPersonToVideoCall = null
    let list = document.getElementsByClassName('online-contact-homepage-item')
    
    for (let item of list) {
        item.style.backgroundColor = 'white'
    } 
    removeSmallVideo()
    closeVideoCallScreen()
}
function failedToSendCallRequestHandler(err) {
    console.log(err)
    resetStates()
    // alert(err.error.message)
}
function failedToRevokeCallRequestHandler(err) {
    console.log(err)
    resetStates()
    // alert(err.error.message)
}
function failedToRejectCallRequestHandler(err) {
    console.log(err)
    resetStates()
    // alert(err.error.message)
}
function failedToAcceptCallRequestHandler(err) {
    console.log(err)
    // alert(err.error.message)
}
function failedToEndCallHandler(err) {
    console.log(err)
    resetStates()
    // alert(err.error.message)
}
function criticalErrorHandler(err){
    console.log(err)
    resetStates()
}

setupErrorHandling(
    failedToSendCallRequestHandler,
    failedToRevokeCallRequestHandler,
    failedToRejectCallRequestHandler,
    failedToAcceptCallRequestHandler,
    failedToEndCallHandler,
    criticalErrorHandler
)

///SUCCESS
var audio = new Audio('../assets/wdtam.mp3');

function receiveSendCallRequestHandler(res) {
    console.log('receiveSendCallRequestHandler', res)
    audio.currentTime = 0
    audio.loop = true;
    audio.play()
    // addVideoCallNotification(res.friend.user_type, res.friend.userId)
    let friend = findFriend(res.friend.user_type, res.friend.userId)
    console.log(res, friend)
    displayMessageOnVideoCallModal(`Would you like to join a call with ${friend.friend.first_name} ${friend.friend.last_name}.`, () => {
        audio.pause()
        audio.currentTime = 0
        if (checkIfInCall()) {
            endCall(personCallingType, personCallingId)
        }
        navigator.mediaDevices.getUserMedia({ video: true, audio: true })
            .then(stream => {

                document.getElementById('streaming-video-id').srcObject = stream
                document.getElementById('streaming-video-id').play()

                function acceptOnceYoureAlone() {
                    if (checkIfInCall()) {
                        setTimeout(acceptOnceYoureAlone, 1000)
                    } else {
                        window.$('#video_call_modal').modal('hide');
                        acceptCallRequest(res.friend.user_type, res.friend.userId)
                        setInCallWith(res.friend.user_type, res.friend.userId)
                        console.log(personCallingId, personCallingType)

                        openVideoCallScreen()
                    }

                }
                setTimeout(acceptOnceYoureAlone, 1000)

            }).catch((err) => {
                rejectCallRequest(res.friend.user_type, res.friend.userId)
                displayModalMessage('Error', "Webcam and/or Microphone not Found on this device")
            })
    }, () => {
        audio.loop = true;
        audio.pause()
        audio.currentTime = 0
        console.log(res.friend.user_type, res.friend.userId)
        rejectCallRequest(res.friend.user_type, res.friend.userId)
    })
}
function receiveRevokeCallRequestHandler(res) {
    console.log('receiveRevokeCallRequestHandler', res)

}
function receiveRejectCallRequestHandler(res) {
    closeVideoCallScreen()
    removeSmallVideo()

    if (document.getElementById('streaming-video-id')) {
        document.getElementById('streaming-video-id').srcObject.getTracks().forEach((t) => {
            t.stop()
        })
    }


	displayMessageOnVideoCallModal(`${selectedPersonToVideoCall.first_name || "The user using this unit"} is not available to video call right now`);
}
function receiveAcceptCallRequestHandler(res) {
    // Don't do anything because simple-peer will call someone and videoStreaming.js will create the second video
    setInCallWith(res.friend.user_type, res.friend.userId)
    console.log('receiveAcceptCallRequestHandler', res)
}
function receiveEndCallHandler(res) {
    console.log('receiveEndCallHandler', res)
    closeVideoCallScreen()
    removeSmallVideo()
    if (document.getElementById('streaming-video-id')) {

        document.getElementById('streaming-video-id').srcObject.getTracks().forEach((t) => {
            t.stop()
        })
    }


    displayMessageOnVideoCallModal("Your call has ended")
}

setupReceiverHandling(
    receiveSendCallRequestHandler,
    receiveRevokeCallRequestHandler,
    receiveRejectCallRequestHandler,
    receiveAcceptCallRequestHandler,
    receiveEndCallHandler
)

function initiateSendCallRequestHandler(res) {
    // remove all modals

}
function initiateRevokeCallRequestHandler(res) {
    console.log('initiateRevokeCallRequestHandler', res)
    closeVideoCallScreen()
    removeSmallVideo()
    if (document.getElementById('streaming-video-id')) {
        document.getElementById('streaming-video-id').srcObject.getTracks().forEach((t) => {
            t.stop()
        })
    }
    displayMessageOnVideoCallModal("Your call has ended")
}
function initiateRejectCallRequestHandler(res) {
    // Don't need to do anything here
    console.log('initiateRejectCallRequestHandler', res)
}
function initiateAcceptCallRequestHandler(res) {
    // don't need to do anything here
    // displayMessageOnVideoCallModal(`Successfully accept call to ${res.friend.user_type}: ${res.friend.userId}`,null,null)

}
function initiateEndCallHandler(res) {
    console.log('initiateEndCallHandler', res)

    closeVideoCallScreen()
    removeSmallVideo()
    displayMessageOnVideoCallModal("Your call has ended")
}

setupInitiatorHandling(
    initiateSendCallRequestHandler,
    initiateRevokeCallRequestHandler,
    initiateRejectCallRequestHandler,
    initiateAcceptCallRequestHandler,
    initiateEndCallHandler
)
/* function setUpVideoCallNotif(){

    // drop down
    let dropdown_wrapper = document.createElement('div');
    dropdown_wrapper.setAttribute('class', 'dropdown show');
    dropdown_wrapper.setAttribute('id', 'video_call_' + 'notifs_icon_wrapper');

    let icon = document.createElement('i');
    icon.setAttribute('class', 'fas fa-video');
    icon.setAttribute('role', 'button');
    icon.setAttribute('data-toggle', 'dropdown');

    let dropdown_menu = document.createElement('dropdown-menu');
    dropdown_menu.setAttribute('class', 'dropdown-menu dropdown-menu-right');
    dropdown_menu.setAttribute('id', 'video_call_' + 'notifs_icon_dropdown');
    // dropdown_wrapper.appendChild(dot);
    dropdown_wrapper.appendChild(icon);
    dropdown_wrapper.appendChild(dropdown_menu);
    return dropdown_wrapper
}
function addVideoCallNotification(friend_type, friendId){
    let item = document.createElement('a')
    item.setAttribute('class', 'dropdown-item')
    item.setAttribute('id', 'video-call-notif-'+ friendId)
    item.addEventListener('click',(e)=>{
        receiveSendCallRequestHandler({friend:{
            userId:friendId,
            user_type:friend_type
        }})
    })
    item.textContent = `${friend_type}: ${friendId} is calling you! Press here!`
    document.getElementById('video_call_' + 'notifs_icon_dropdown').appendChild(item)
}
function removeVideoCallNotification(friend_type, friendId){
    document.getElementById('video-call-notif-'+ friendId).remove()
} */