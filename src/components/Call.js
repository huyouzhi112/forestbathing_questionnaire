import React, { Component, useState, useEffect } from "react";
import { TouchableOpacity, StyleSheet, View, Text, Image } from 'react-native'

import {ImPhoneHangUp} from "react-icons/im";
import { BsFillMicMuteFill, BsFillCameraVideoOffFill} from "react-icons/bs";
import {MdCameraswitch} from "react-icons/md"
import { SubTitle } from "chart.js";

export default function Call({ socket, ...restProps }) {
    const name = "Brenda Nejati"

    useEffect(() => {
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
    
            socket.on('friends_online', (friends_online) => {
                // socket.emit('Login', { section: video_stream_user_type, userID: video_stream_user_id })
                console.log("friends_online", friends_online);
                friends_online.onlineContacts.forEach((f) => {
                    try {
                        addFriendOnline(f)
                    } catch (e) {
                        console.log(e)
                    }
                })
            })
    
            // socket.on('receive_notification', (notification) => {
            //     displayMessageOnNotificationModal(notification.message, () => { selectedPersonToVideoCall = { id: notification.senderId, user_type: notification.senderType }; startVideoCall(); }, () => { selectedPersonToVideoCall = null })
            //     appendNotification(notification)
            // })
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
            // console.log("Called authentication with: ", token)
            checkSocketAuthenticated()
        }
        console.log(socket)
      }, [socket]);


    function checkSocketAuthenticated(){
        if(socket.connected == false){
            console.log("Attempting token reconnection")
            socket.emit("authentication", {token:localStorage.getItem("token")})
            socket.connect()
            } else {
            setTimeout(checkSocketAuthenticated, 500)
        }
    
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