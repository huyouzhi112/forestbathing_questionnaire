// $(document).ready(async function () {
//     createVideoCallScreen()
// })
import React, { Component, useState, useEffect } from "react";
import {checkIfInCall, endCall, sendCallRequest, acceptCallRequest, revokeCallRequest, rejectCallRequest} from 'videoStreaming.js'

let requestingPersonId
let requestingPersonType
let personCallingId
let personCallingType
let domain = "http://localhost:8000/";

function setSentCallRequestTo(friend_type, friendId) {
    requestingPersonId = friendId
    requestingPersonType = friend_type
}
function setInCallWith(friend_type, friendId) {
    personCallingId = friendId
    personCallingType = friend_type
}
export function createSecondVideo(stream) {
    document.getElementById('second-streaming-picture-id').style.display = 'none'
    document.getElementById('second-streaming-video-id').style.display = 'block'
    document.getElementById('second-streaming-video-id').srcObject = stream
    document.getElementById('second-streaming-video-id').play()
}
function addVideoElement(videoHTML) {
    document.getElementById('container-videos-id').appendChild(videoHTML)
}
export function openVideoCallScreen() {
    document.getElementById('body_pane').style.display = 'none';
    document.getElementById('page-header').style.display = 'none';
    document.getElementById('video-call-screen-id').style.display = 'block'
}
function closeVideoCallScreen() {
    document.getElementById('body_pane').style.display = 'block';
    document.getElementById('page-header').style.display = 'block';
    document.getElementById('video-call-screen-id').style.display = 'none'
    // requestingPersonId = null
    // requestingPersonType = null
    // personCallingId = null
    // personCallingType = null
    // selectedPersonToVideoCall = null
}
function removeSmallVideo(){
    // Move the second streaming picture and video back to the video call screen
    if (document.getElementById('second-streaming-video-id').parentElement != document.getElementById('container-videos-id')) {
        document.getElementById('container-videos-id').appendChild(document.getElementById('second-streaming-video-id'))
    }
    if (document.getElementById('second-streaming-picture-id').parentElement != document.getElementById('container-videos-id')) {
        document.getElementById('container-videos-id').appendChild(document.getElementById('second-streaming-picture-id'))
    }
    // Change styling to video call screen styling
    document.getElementById('second-streaming-video-id').setAttribute('class', 'vid-partner')
    document.getElementById('second-streaming-picture-id').setAttribute('class', 'vid-partner')
    // delete wrapper
    if(document.getElementById('wrapper-for-vid-minimized')){
        document.getElementById('wrapper-for-vid-minimized').remove()
    }
}
function minimizeVideoCall() {
    closeVideoCallScreen()
    let wrapper
    if (document.getElementById('wrapper-for-vid-minimized')) {
        wrapper = document.getElementById('wrapper-for-vid-minimized')
        wrapper.style.display = 'block'
    } else {
        // minimized vid
        wrapper = document.createElement('div')
        wrapper.id = 'wrapper-for-vid-minimized'
        wrapper.setAttribute('class', 'minimized-vid-wrapper')
        // Exit button will end/revoke the call and move all the videos/pictures from minimized to large
        const exitButton = document.createElement('button')
        exitButton.textContent = "X"
        exitButton.addEventListener('click', (e) => {
            if (checkIfInCall()) {
                // console.log(personCallingType, personCallingId)
                endCall(personCallingType, personCallingId)
                setInCallWith(null, null)
            } else {
                revokeCallRequest(requestingPersonType, requestingPersonId)
                setSentCallRequestTo(null, null)
            }
            removeSmallVideo()
        })
        exitButton.setAttribute('class', 'exit-minimized-vid-but')
        wrapper.appendChild(exitButton)
        document.getElementById('mini-player').appendChild(wrapper)
    }


    if (document.getElementById('second-streaming-video-id').srcObject && document.getElementById('second-streaming-video-id').srcObject.active) {
        wrapper.prepend(document.getElementById('second-streaming-video-id'))
        document.getElementById('second-streaming-video-id').setAttribute('class', 'vid-minimized')
        document.getElementById('second-streaming-video-id').addEventListener('click', (e) => {
            maximizeVideoCall()
        })
    } else {
        wrapper.prepend(document.getElementById('second-streaming-picture-id'))
        document.getElementById('second-streaming-picture-id').style.display = 'block'
        document.getElementById('second-streaming-picture-id').setAttribute('class', 'vid-minimized')
        document.getElementById('second-streaming-picture-id').addEventListener('click', (e) => {
            maximizeVideoCall()
        })
    }
}
function maximizeVideoCall() {
    // Hide wrapper for minimized vid
    document.getElementById('wrapper-for-vid-minimized').style.display = 'none'
    openVideoCallScreen()
    // Check if the partner's stream is working, if it is: add the partner's video to video call screen, if not at the picture to video call screen
    if (document.getElementById('second-streaming-video-id').srcObject && document.getElementById('second-streaming-video-id').srcObject.active) {
        document.getElementById('container-videos-id').appendChild(document.getElementById('second-streaming-video-id'))
        document.getElementById('second-streaming-video-id').setAttribute('class', 'vid-partner')
    } else {
        document.getElementById('container-videos-id').appendChild(document.getElementById('second-streaming-picture-id'))
        document.getElementById('second-streaming-picture-id').setAttribute('class', 'vid-partner')
    }

}
function createVideoCallScreen() {
    let main_container = document.getElementById("page-main-section");

    let main_header = document.getElementById('page-header');

    // document.getElementById('body_pane').style.display = 'none';
    // document.getElementById('page-header').style.display = 'none';

    let back_button = document.createElement('button');
    back_button.textContent = "Back";


    let main_text = document.createElement("p");
    main_text.textContent = "hello world"

    let vid_container = document.createElement('div');
    vid_container.setAttribute('class', 'video-call-screen');
    vid_container.setAttribute('id', 'video-call-screen-id');

    let self_vid_div = document.createElement('video')
    self_vid_div.setAttribute("id", "streaming-video-id")
    self_vid_div.setAttribute('class', 'vid-self')
    self_vid_div.autoplay = true
    self_vid_div.muted = true
    self_vid_div.playsinline = true
    vid_container.appendChild(self_vid_div)

    let partner_vid_div = document.createElement('video')
    partner_vid_div.setAttribute("id", "second-streaming-video-id")
    partner_vid_div.setAttribute('class', 'vid-partner')
    partner_vid_div.autoplay = true
    partner_vid_div.muted = false
    partner_vid_div.playsinline = true
    vid_container.appendChild(partner_vid_div)

    let partner_vid_img = document.createElement('img')
    partner_vid_img.setAttribute('id', 'second-streaming-picture-id')
    partner_vid_img.setAttribute('class', 'vid-partner')
    vid_container.appendChild(partner_vid_img)

    let containerForVideos = document.createElement('div')
    containerForVideos.setAttribute('id', 'container-videos-id')
    vid_container.appendChild(back_button)
    vid_container.appendChild(containerForVideos)


    let action_div = document.createElement('div');
    action_div.setAttribute('class', 'vid-action-bar');

    let action_item = document.createElement('div');
    action_item.setAttribute('class', 'action-item');

    let tabs = [
        {
            name: 'Mute',
            img: '../assets/microphone.svg',
            action: () => {
                if (document.getElementById('streaming-video-id').srcObject.getAudioTracks()[0].enabled) {
                    document.getElementById('streaming-video-id').srcObject.getAudioTracks()[0].enabled = false
                    document.getElementById('btn_action_Mute').src = '../assets/mute.svg'
                } else {
                    document.getElementById('streaming-video-id').srcObject.getAudioTracks()[0].enabled = true
                    document.getElementById('btn_action_Mute').src = '../assets/microphone.svg'
                }
            }
        },
        {
            name: 'Video',
            img: '../assets/videooff.svg',
            action: () => {
                if (document.getElementById('streaming-video-id').srcObject.getVideoTracks()[0].enabled) {
                    document.getElementById('streaming-video-id').srcObject.getVideoTracks()[0].enabled = false
                    document.getElementById('btn_action_Video').src = '../assets/cameraoff.svg'
                } else {
                    document.getElementById('streaming-video-id').srcObject.getVideoTracks()[0].enabled = true
                    document.getElementById('btn_action_Video').src = '../assets/videooff.svg'
                }

            }
        },
        {
            name: 'End Call',
            img: '../assets/endcall.svg',
            action: () => {
                try {
                    if (checkIfInCall()) {
                        // console.log(personCallingType, personCallingId)
                        endCall(personCallingType, personCallingId)
                        setInCallWith(null, null)
                    } else {
                        revokeCallRequest(requestingPersonType, requestingPersonId)
                        setSentCallRequestTo(null, null)

                    }
                } catch (e) {
                    displayMessageOnVideoCallModal(e.message)
                }

            }
        }
    ]

    for (let i = 0; i < tabs.length; i++) {

        let new_button_div = document.createElement('div');
        new_button_div.setAttribute('class', 'action-item');

        let btn_img = document.createElement('img');
        btn_img.setAttribute('id', 'btn_action_' + tabs[i].name)
        btn_img.src = tabs[i].img;
        btn_img.addEventListener('click', (e) => {
            tabs[i].action()
        })

        let btn_text = document.createElement('p');
        btn_text.textContent = tabs[i].name;

        new_button_div.appendChild(btn_img);
        new_button_div.appendChild(btn_text);

        action_div.appendChild(new_button_div)
    }

    back_button.addEventListener('click', () => {
        minimizeVideoCall()
    })

    vid_container.appendChild(action_div);
    main_container.appendChild(vid_container);
    vid_container.style.display = 'none'


}
function openInNewTab(url) {
    const win = window.open(url, '_blank');
    win.focus();
}
function createModalForVideoCall() {
    let new_modal = document.createElement('div');
    new_modal.setAttribute('class', 'modal');
    new_modal.setAttribute('data-backdrop', 'false');
    new_modal.setAttribute('id', 'video_call_modal');
    new_modal.setAttribute('role', 'dialog');
    new_modal.setAttribute('style', "background-color: rgba(0, 0, 0, 0.5);");

    // new_modal.addEventListener('click', function (event) {
    //     $(event.target).modal('hide');
    // });
    let modal_header = document.createElement('div');
    modal_header.setAttribute('class', 'modal-header');
    let modal_dialog = document.createElement('div');
    modal_dialog.setAttribute('class', 'modal-dialog');
    modal_dialog.setAttribute('role', 'document');
    let modal_content = document.createElement('div');
    modal_content.setAttribute('class', 'modal-content ');





    let modal_body = document.createElement('div');
    modal_body.setAttribute('class', 'modal-body');
    modal_body.setAttribute('id', 'video_call_body_id')

    // let modal_text = document.createElement('p');
    // modal_text.textContent = text;

    // let modal_footer = document.createElement('div');
    // modal_footer.setAttribute('class', 'modal-footer');

    // buttons_array.forEach(element => {
    //     modal_footer.appendChild(element);
    // });
    let close_button = document.createElement('button');
    close_button.setAttribute('class', 'close');
    close_button.setAttribute('data-dismiss', 'modal');
    close_button.setAttribute('aria-label', 'Close');
    close_button.textContent = 'x';
    // modal_body.appendChild(modal_text);

    // modal_header.appendChild(modal_title);
    modal_header.appendChild(close_button);

    modal_content.appendChild(modal_header);
    // 
    modal_content.appendChild(modal_body);
    // modal_content.appendChild(footer);

    modal_dialog.appendChild(modal_content);

    new_modal.appendChild(modal_dialog);

    return new_modal;
}
function displayMessageOnVideoCallModal(message, confirmFunction, cancelFunction) {
    document.getElementById('video_call_body_id').innerHTML = ''
    let modal_text = document.createElement('p');
    modal_text.textContent = message;
    document.getElementById('video_call_body_id').appendChild(modal_text)
    // let clickedButton = false
    if (confirmFunction) {
        let confirmButton = document.createElement('button')
        confirmButton.textContent = "Confirm"
        confirmButton.addEventListener('click', (e) => {
            // clickedButton = true
            confirmFunction()
            window.$('#video_call_modal').modal('hide');
        })
        document.getElementById('video_call_body_id').appendChild(confirmButton)
    }

    if (cancelFunction) {
        let cancelButton = document.createElement('button')
        cancelButton.textContent = "Cancel"
        cancelButton.addEventListener('click', () => {
            // clickedButton = true
            cancelFunction()
            window.$('#video_call_modal').modal('hide');

        })
        // window.$('#video_call_modal').on('hide.bs.modal',function(){
        //     if(!clickedButton){
        //         cancelFunction()

        //     }
        // })
        document.getElementById('video_call_body_id').appendChild(cancelButton)

    }
    window.$('#video_call_modal').modal({backdrop: 'static', keyboard: false});

}







/* 
Display all online friends (allow for adding and removing) (work on mobile and desktop)
Allow for video calling by clicking on the name
On disconnect, remove all online friends, on reconnect, fetch all online friends again
*/
let onlines = []
function addFriendOnline(friend){
    let alreadyOnline = false
    onlines.forEach((u)=>{
        if(u.user_type && u.user_type == friend.user_type && u.id==friend.id){
            alreadyOnline = true
            console.log("already online")
        }
        if(u.user_type && u.unit_type == friend.user_type && u.id==friend.id){
            alreadyOnline = true
            console.log("already online")
        }
    })
    if(!alreadyOnline){
        onlines.push(friend)
        if(document.getElementById('online-contact-homepage-list')){
            let url = new URLSearchParams(window.location.search)
            let friend_card = createContactCard(friend, true, url.get("navTab")=="Home");
            document.getElementById('online-contact-homepage-list').appendChild(friend_card)
        }

    }

}
function removeFriendOnline(friend){
    let alreadyOnline = false
    onlines.forEach((u,i)=>{
        if(u.user_type == friend.user_type && u.id==friend.id){
            alreadyOnline = true
            onlines.splice(i,1)
        }
    })
    if(alreadyOnline){
        if (document.getElementById('online-contact-homepage-list')) {
            let name_id;
            if (friend.user_type === 'unit') {
                name_id = friend.id;
            } else {
                name_id = friend.first_name + friend.last_name;
            }
            document.getElementById('online-contact-homepage-list').removeChild(document.getElementById("cont-"+ name_id).parentElement)
        }

    }
}
export function emptyOnlineList(){
    onlines = []
    document.getElementById('online-contact-homepage-list').innerHTML = ''

}

//Creates a Contact List card
//Same as the friend card but instead of friend dropdown menu, we put video call icon
function createContactCard(friend, displayOnlineStatus, onHomePage) {
    console.log("createcontactcard");
    let column_wrapper = document.createElement('div');

    //When the contact card is on a desktop home page, the card must take up the whole width of the parent container
    if (onHomePage && (window.innerWidth> global.max_mobile_screen_width)) {
        column_wrapper.setAttribute('class', "new-stuff");
        column_wrapper.setAttribute('style', 'padding-left:10px;padding-right:10px;');

    }
    else {
        column_wrapper.setAttribute('class', "new-stuff col-lg-4");

    }

    let container = document.createElement('div');

    //if the contact card is on the page, there is no shadow around the element
    //otherwise, the two classes result in a similar appearance
    if (onHomePage) {
        column_wrapper.addEventListener('click',()=>{
            // console.log(document.getElementsByClassName('online-contact-homepage-item'))
            let list = document.getElementsByClassName('online-contact-homepage-item')
    
            for (let item of list) {
                item.style.backgroundColor = 'white'
            } 
    
            column_wrapper.children[0].style.backgroundColor = '#dcedc8'
            selectedPersonToVideoCall = friend
        })
        container.setAttribute('class', 'online-contact-homepage-item');
        if(selectedPersonToVideoCall){
            if(selectedPersonToVideoCall.id == friend.id){
                container.style.backgroundColor = '#dcedc8'
            }
        }
    }
    else {
        container.setAttribute('class', 'basic-container');
    }

    //create the id for the contact card container; this is needed for 
	let name_id;
	if (friend.user_type === "unit") {
		name_id = friend.id;
	} else {
    name_id = friend.first_name + friend.last_name;
	}
    container.setAttribute('id', "cont-" + name_id);

    //creates the contact's profile picture
    // container.appendChild(setPhoto(friend.profilePicture, friend.id))


    //add the small green circle to indicate that contact is online
    if (displayOnlineStatus) {

        let onlineIcon = document.createElement('div');
        onlineIcon.setAttribute('class', 'online-icon');
        container.appendChild(onlineIcon);
    }

    //add's the contact's name to the contact card
    let friend_name = friend.user_type === "unit" ? friend.id : friend.first_name + ' ' + friend.last_name;

    let name_text = document.createElement('h5');
    name_text.textContent = friend_name;
    name_text.setAttribute('style', 'display:inline');
    container.appendChild(name_text);


    //creates the call button
    let call_btn = document.createElement('i')
    call_btn.setAttribute('class', 'call-btn fas fa-video tester-style');
    // call_btn.addEventListener('click',function () {
    //     openInNewTab('video_call.html')});

    call_btn.addEventListener('click', async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
            document.getElementById('streaming-video-id').srcObject = stream
            document.getElementById('streaming-video-id').play()

            sendCallRequest(friend.user_type, friend.id)
            setSentCallRequestTo(friend.user_type, friend.id)
            openVideoCallScreen()
            // if (friend.user_type == 'unit') {
            //     document.getElementById('second-streaming-picture-id').src = `../assets/icon.png`
            // } else {
            //     let friendMeta = await getSpecific(friend.user_type, friend.id)
            //     if (friendMeta[friend.user_type.toLowerCase()].profilePictureId) {

            //         const photo = await getPhotoMeta(friendMeta[friend.user_type.toLowerCase()].profilePictureId)
            //         document.getElementById('second-streaming-picture-id').src = `${BACKEND_URL}${photo.source}`
            //     } else {
            //         document.getElementById('second-streaming-picture-id').src = `../assets/icon.png`
            //     }
            // }
            
            document.getElementById('second-streaming-picture-id').style.display = 'block'
            document.getElementById('second-streaming-video-id').style.display = 'none'
        } catch (e) {
            console.log(e)
            displayMessageOnVideoCallModal(e.message)
        }

    });


    container.appendChild(call_btn);
    column_wrapper.appendChild(container);
    return column_wrapper;
}


let selectedPersonToVideoCall

function loadOnlineContactsHomePage() {

    try {
        let online_contact_quick_access = document.createElement('div');
        online_contact_quick_access.setAttribute('id', 'online-contact-homepage');
        //if the website is being viewed on a desktop, set the class that allows scrolling
        if (window.innerWidth> global.max_mobile_screen_width) {
            online_contact_quick_access.setAttribute('class', 'online-contact-homepage-container');
        }
        else {
            online_contact_quick_access.setAttribute('class', 'mobile-online-contact-homepage-container');
        }

        //create the header for the online contact home page module
        let onlineContactHomeHeader = document.createElement('h4');
        onlineContactHomeHeader.textContent = 'Online Friends and Family';
        onlineContactHomeHeader.setAttribute('style', 'padding: 5px;')
        online_contact_quick_access.appendChild(onlineContactHomeHeader);


        //friendContainerInfo [0] contains the list of friend containers
        //friendContainerInfo[1] contains the id of the friend containers
        // let friendContainerInfo = await createOnlineContactCardsAndIdList(existing_friends, true);
        // //add the friend search card onto the friends panel
        let friends_container = document.createElement('div');
        friends_container.setAttribute('id', 'online-contact-homepage-list');
        //fix the container formatting if the online contacts will be displayed on desktop home page
        if ((window.innerWidth> global.max_mobile_screen_width)) {
            friends_container.setAttribute('class', 'online-contact-homepage-list');
        }
        else {
            friends_container.setAttribute('class', 'row colors friend-container');
			}
		console.log('onlines', onlines);
        onlines.forEach((f)=>{
            let url = new URLSearchParams(window.location.search)
            let friend_card = createContactCard(f, true, url.get("navTab")=="Home");
            friends_container.appendChild(friend_card)
        })

        // console.log('NEW friendContainerInfo ' + friendContainerInfo);
        online_contact_quick_access.appendChild(friends_container);
        // if(document.getElementById('online-contact-homepage')){
        // body_pane.replaceChild(online_contact_quick_access,document.getElementById('online-contact-homepage'))
        // }else{
        const startVideoButton = document.createElement("button")
        startVideoButton.textContent = "Start Video Call"
        startVideoButton.style = ""
        startVideoButton.addEventListener('click', async (e)=>{
            startVideoCall()
        })
        online_contact_quick_access.appendChild(startVideoButton)
        
        return online_contact_quick_access
        // }

        //format overflow names
        //formatNameOverflow(friendContainerIdList, "H5", 0.90);

    } catch (error) {
        console.log(error);
        // displayModalMessage('Error', 'Could not find your account details. Please try again later and contact us if the problem persists.');
    }
}
async function startVideoCall(){
    //try {
        if(!selectedPersonToVideoCall){
            console.log('error')
            return
        }
	    console.log('startVideoCall', selectedPersonToVideoCall)
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        document.getElementById('streaming-video-id').srcObject = stream
        document.getElementById('streaming-video-id').play()
				
        sendCallRequest(selectedPersonToVideoCall.user_type, selectedPersonToVideoCall.id)
        setSentCallRequestTo(selectedPersonToVideoCall.user_type, selectedPersonToVideoCall.id)
        openVideoCallScreen()

        // if (selectedPersonToVideoCall.user_type !== "unit") {
		// 	let friendMeta = await getSpecific(selectedPersonToVideoCall.user_type, selectedPersonToVideoCall.id)
        // if (friendMeta[selectedPersonToVideoCall.user_type.toLowerCase()].profilePictureId) {
        //     const photo = await getPhotoMeta(friendMeta[selectedPersonToVideoCall.user_type.toLowerCase()].profilePictureId)
        //     document.getElementById('second-streaming-picture-id').src = `${BACKEND_URL}${photo.source}`
        // } else {
        //     document.getElementById('second-streaming-picture-id').src = `../assets/icon.png`

        // }
        document.getElementById('second-streaming-picture-id').style.display = 'block'
        document.getElementById('second-streaming-video-id').style.display = 'none'
	// 		}
    // } catch (e) {
    //     console.log(e)
    //     // displayModalMessage('Error', "Webcam and/or Microphone not Found on this device")
    //     displayMessageOnVideoCallModal(e.message)
    // }
}

async function loadOnlineContacts() {
    document.getElementById('body_pane').innerHTML = ''
    document.getElementById('body_pane').appendChild(createOnlineContactsList(false))
}    
function createOnlineContactsList(onHomePage) {
    try {
        let friends_container = document.createElement('div');
        friends_container.setAttribute('id', 'online-contact-homepage-list');
        //fix the container formatting if the online contacts will be displayed on desktop home page
        if (onHomePage && (window.innerWidth> global.max_mobile_screen_width)) {
            friends_container.setAttribute('class', 'online-contact-homepage-list');
        }
        else {
            friends_container.setAttribute('class', 'row colors friend-container');
        }
        onlines.forEach((f)=>{
            let url = new URLSearchParams(window.location.search)
            let friend_card = createContactCard(f, true, url.get("navTab")=="Home");
            friends_container.appendChild(friend_card)
        })
        return friends_container

    } catch (error) {
        console.log(error);

        // displayModalMessage('Error', 'Could not find your account details. Please try again later and contact us if the problem persists.');
    }
};
