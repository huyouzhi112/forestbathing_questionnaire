import React, { Component, useState, useEffect, useContext } from "react";
import { TouchableOpacity, StyleSheet, View, Text, Image } from 'react-native'
import { useHistory, useParams } from "react-router-dom";
import {ImPhoneHangUp} from "react-icons/im";
import { BsFillMicMuteFill, BsFillCameraVideoOffFill} from "react-icons/bs";
import {MdCameraswitch} from "react-icons/md"
import { SubTitle } from "chart.js";
import {SocketContext} from '../socket.js';
export default function Call(props) {
    const name = "Brenda Nejati"
    const socket = useContext(SocketContext);
    let params = useParams()
    const history = useHistory();
    const [mySession, setMySession] = useState(null);

    useEffect(()=>{
        sendCallRequest("resident", params.residentId)
        setupReceiverHandling()
    })
    function sendCallRequest(friend_type, friendId) {
        if (mySession.personCallingId != 'null' || mySession.personCallingType != 'null') {
            throw Error("Unable to request call when you're already within a call. Please end current call before requesting another one.")
        }
        if (mySession.sentCallRequests.length != 0 && document.getElementById('streaming-video-id')) {
            throw Error("Unable to request call when you've already made a request. Please end current call before requesting another one.'")
        }
        socket.emit('send call request', {
            from_id: params.userId,
            from_ty: "EPAU",
            to_id: friendId,
            to_ty: friend_type,
            token: localStorage.getItem("token"),
        })
    }

    function updateMySession(response) {
        let my_session = response.user.session
        my_session.sentCallRequests = response.user.sentCallRequests
        my_session.receivedCallRequests = response.user.receivedCallRequests
        setMySession(my_session)
    }

    function receiveRevokeCallRequestHandler(res) {
        console.log('receiveRevokeCallRequestHandler', res)
    }

    function setupReceiverHandling() {
        socket.on("receiver update", (response) => {
            console.log(response)
            // if (response.update_type == 'video_streaming_received_send_call_request') {
            //     updateMySession(response)
            //     receiveSendCallRequestHandler(response)
            // }
            if (response.update_type == 'video_streaming_received_revoke_call_request') {
                updateMySession(response)
                receiveRevokeCallRequestHandler(response)
            }
            else if (response.update_type == 'video_streaming_received_reject_call_request') {
                updateMySession(response)
                history.goBack();
            }
            else if (response.update_type == 'video_streaming_received_accept_call_request') {
                updateMySession(response)
            }
            else if (response.update_type == 'video_streaming_received_end_call') {
                updateMySession(response)
                history.goBack();
            }
            else if (response.update_type == 'video_streaming_received_unexpect_disconnection') {
                console.log("TRYING TO RECONNECT@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@")
                updateMySession(response)
                history.goBack();
            }
            else {
                console.log(response)
                alert("Special kind of receival?")
            }
        })
    }
    return (
        <View style={styles.call_container}>
            <View style={styles.header}>
                <Text style={styles.header_text}>On Call with {name}</Text>
            </View>
            <View style={styles.selfie}>
                <View style={styles.cam_bg}>
                    <MdCameraswitch style={{fontSize: "150%"}}></MdCameraswitch>
                </View>
            </View>
            <View style={styles.icon_group}>
                <View style={styles.icon_bg}>
                    <BsFillMicMuteFill style={{fontSize: "2rem"}}></BsFillMicMuteFill>
                </View>
                <View style={[styles.icon_bg, {backgroundColor: "#FF0000"}]}>
                    <ImPhoneHangUp style={{fontSize: "2rem", color: "white"}}></ImPhoneHangUp>
                </View>
                <View style={styles.icon_bg}>
                    <BsFillCameraVideoOffFill style={{fontSize: "2rem"}} ></BsFillCameraVideoOffFill>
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
        positon: "absolute",
        left: "85%",
        top: "85%"
    },
    selfie: {
        width: "25%",
        height: "30%",
        position: "absolute",
        right: "0%",
        top: "10%",
        backgroundColor: "black",
        borderWidth: "0.5vw",
        borderColor: "white"
    }
})