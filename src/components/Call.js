import React, { Component, useState, useEffect, useContext, useRef } from "react";
import { TouchableOpacity, StyleSheet, View, Text, Image } from 'react-native'
import Peer from "simple-peer";
import { useHistory, useParams } from "react-router-dom";
import {ImPhoneHangUp} from "react-icons/im";
import { BsFillMicMuteFill, BsFillCameraVideoOffFill} from "react-icons/bs";
import {MdCameraswitch} from "react-icons/md"
import {SocketContext, useSend, useRevoke, useEnd} from '../socket.js';
import styled from "styled-components";


export default function Call(props) {
    const name = "Brenda Nejati"
    const socket = useContext(SocketContext);
    let params = useParams()
    const history = useHistory();
    const [client, setClient] = useState(null);
    const [currStream, setStream] = useState();
    const [callAccepted, setCallAccepted] = useState(false);
    const [face, setFace] = useState(true);

    const sendCall = useSend()
    const revokeCall = useRevoke()
    const endCall = useEnd()

    const userVideo = useRef();
    const partnerVideo = useRef();
    
    const Video = styled.video`
        width: 100%;
        height: 100%;
    `;
    const VideoFront = styled.video`
        width: 100%;
        height: 100%;
        facingMode: 'user';
    `;
    const VideoBack = styled.video`
        width: 100%;
        height: 100%;
        facingMode: {
            exact: 'environment'
        },
    `;

    useEffect(()=>{
        var video = document.createElement('video');
        video.style.width = '100%';
        video.style.height = '100%';
        video.setAttribute('autoplay', '');
        video.setAttribute('muted', '');
        video.setAttribute('playsinline', '');

        let constraints = {
            audio: false,
            video: face ? "user" : "environment"
        } 

        // navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then(stream => {
        //     setStream(stream);
        //     if (userVideo.current) {
        //       userVideo.current.srcObject = stream;
        //     }
        // })
        navigator.mediaDevices.getUserMedia(constraints).then(function success(stream) {
            video.srcObject = stream;
            setStream(stream)
            if (userVideo.current) {
                userVideo.current.srcObject = stream;
            }
        }, [face]);
          
          
        socket.on('BackOffer', FrontAnswer)
        socket.on('BackAnswer', SignalAnswer)
        socket.on('SessionActive', SessionActive)
        socket.on('CreatePeer', MakePeer)
        socket.on('RemovePeer', RemovePeer)

        socket.on('initiator update', ((response) => {
            if (response.update_type === "video_streaming_initiated_end_call") history.goBack();
        }))

        socket.on("receiver update", ((response) => {
            if (response.update_type === "video_streaming_received_reject_call_request") history.goBack();
            else if (response.update_type === "video_streaming_received_end_call") history.goBack();
            else if (response.update_type === "video_streaming_received_unexpect_disconnection") history.goBack();
        }))
        sendCall("unit", params.recipientId, params.userId)
        return ()=> {
            endCall("unit", params.recipientId, params.userId)
            revokeCall("unit", params.recipientId, params.userId)
            userVideo.current.srcObject.getTracks().forEach((t) => {
                t.stop()
            })
        }
    }, [face])


    /* SIMPLE PEER CONNECTIONS */
    //used to initialize a peer
    function InitPeer(type) {
        console.log("INIT PEER")
        let peer = new Peer({
            initiator: (type == 'init') ? true : false, stream: userVideo.current.srcObject, trickle: false, iceTransportPolicy: 'relay',
            config: {
                iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:global.stun.twilio.com:3478?transport=udp' }, {
                    urls: "turn:turn.braintagger.com:3478",
                    username: "System",
                    credential: "Pass1@"
                }]
            }
        })
        // if type is true true then we send request, else we wait
        peer.on('stream', function (stream) {
            // when we get stream from other user we will create another video
            console.log("MAKE A NEW VIDEO")
            setCallAccepted(true)
            if (partnerVideo.current) {
                partnerVideo.current.srcObject = stream;
            }
            setStream(peer.streams[0])
            userVideo.current.srcObject = peer.streams[0];
        })
        peer.on('close', function () {
            RemovePeer()
            peer.destroy()
        })
        // peer.on('data', function (data) {
        //     console.log("INIT PEER DATA")
        //     let decodedData = new TextDecoder('utf-8').decode(data)
        //     let peervideo = document.querySelector('#peerVideo')
        //     peervideo.style.filter = decodedData
        // })

        peer.on('error', err => {
            console.log('ERROR DETECTED', err)
        })
        return peer
    }

    //for peer of type init
    function MakePeer() {
        console.log("MAKE PEER")
        setClient({...client, gotAnswer: false})
        let peer = InitPeer('init')
        peer.on('signal', function (data) {
            console.log("makepeer signal")
            if (!client.gotAnswer) {
                data.token = localStorage.getItem("token").split(" ")[1];
                socket.emit('Offer', data)
            }
        })
        setClient({...client, peer})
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
        setClient({...client, peer})
    }

    function SignalAnswer(answer) {
        console.log("Signal ANSWER")
        setClient({...client, gotAnswer: true})
        let peer = client.peer
        peer.signal(answer)
    }

    function SessionActive() {
        console.log("SESSION ACTIVE")
        document.write('Session Active. Please come back later')
    }

    function RemovePeer() {
        console.log("REMOVE PEER")
        if (client.peer) {
            client.peer.destroy()
        }
    }
    

    return (
        <View style={styles.call_container}>
            <View style={styles.header}>
                <Text style={styles.header_text}>On Call with {params.recipientId}</Text>
            </View>
            
            <View style={styles.selfie}>
            {currStream && (face ? <VideoFront playsInline muted ref={userVideo} autoPlay /> : <VideoBack playsInline muted ref={userVideo} autoPlay />)}
                {/* <View style={[styles.cam_bg, {position: "absolute"}]} >
                    <MdCameraswitch style={{fontSize: "150%"}} onClick={() => setFace(!face)}></MdCameraswitch>
                </View> */}
            </View>

            <View style={styles.clientVideo}>
                {callAccepted && <Video playsInline ref={partnerVideo} autoPlay />}
            </View>
            <View style={styles.icon_group}>
                <View style={styles.icon_bg}>
                    <BsFillMicMuteFill style={{fontSize: "2rem"}} onClick={()=>partnerVideo.current.muted = !partnerVideo.current.muted}></BsFillMicMuteFill>
                </View>
                <View style={[styles.icon_bg, {backgroundColor: "#FF0000"}]}>
                    <ImPhoneHangUp style={{fontSize: "2rem", color: "white"}} onClick={()=>history.goBack()}></ImPhoneHangUp>
                </View>
                <View style={styles.icon_bg}>
                    <BsFillCameraVideoOffFill style={{fontSize: "2rem"}} onClick={() => {
                        userVideo.current.srcObject.getTracks().forEach((t) => t.stop())}}></BsFillCameraVideoOffFill>
                </View>
            </View>
        </View>
    )
};


const styles = StyleSheet.create({
    header: {
        width: "100%",
        height: "10%",
        backgroundColor: "black",
        justifyContent: "flex-end"
    },
    header_text: {
        color: "white",
        fontSize: "300%",
        fontWeight: "bold",
        marginBottom: "1%",
        marginLeft: "3%"
    },
    call_container: {
        width: '100%',
        height:'100%',
        backgroundColor: "#F6F6F6",
        alignItems: "center",
        justifyContent: 'flex-start'
    },
    icon_group: {
        position: "absolute",
        bottom: "10%",
        width: '100%',
        flexDirection: "row",
        justifyContent: "space-evenly"
    },
    icon_bg: {
        width: "7vw",
        height: "7vw",
        backgroundColor: "white",
        borderRadius: "50%",
        alignItems: "center",
        justifyContent: "center"
    },
    cam_bg: {
        width: "3vw",
        height: "3vw",
        backgroundColor: "white",
        borderRadius: "50%",
        alignItems: "center",
        justifyContent: "center",
        // positon: "absolute",
        left: "85%",
        top: "80%"
    },
    selfie: {
        width: "25%",
        height: "fit-content",
        position: "absolute",
        right: "0%",
        top: "10%",
        backgroundColor: "black",
        borderWidth: "0.5vw",
        borderColor: "white",
        zIndex: 3
    },
    clientVideo: {
        width: "100%",
        height: "100%"
    }
})