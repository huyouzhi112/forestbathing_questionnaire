import React, { useState, useEffect } from 'react'
import { TouchableOpacity, TouchableWithoutFeedback, StyleSheet, View, TextInput, SafeAreaView, Text, Image } from 'react-native'
import { AiOutlineLeft, AiOutlineArrowDown, AiTwotoneAudio } from "react-icons/ai";
import { useHistory } from "react-router-dom";
import ChatNavigation from "./ChatNavigation"

export default function RecordAudio(props) {
    const [recordTime, setRecordTime] = useState(0)
    const [isRecording, setIsRecording] = useState(false)
    const [intervalId, setInrervalId] = useState(null)

    const history = useHistory();

    const toggleIsRecoding = () => {
        console.log("current recording status", isRecording)
        isRecording ? endRecording() : startRecording()
    }

    const startRecording = () => {
        console.log("start recording")
        setIsRecording(true)

        // change the UI

        // record 
        // let id = setInterval(function() {setRecordTime(recordTime + 1)}, 1000);
        // setInrervalId(id)
    }

    const endRecording = () => {
        console.log("end recording")
        setIsRecording(false)

        // clearInterval(setInrervalId)
    }


    return (
        <View style={styles.profile_container}>
            <ChatNavigation></ChatNavigation>
                <TouchableOpacity
                    style={styles.back_button}
                    onPress={() => { history.goBack() }}
                >
                    <AiOutlineLeft size={30} color={'#2B8D8D'} ></AiOutlineLeft>
                </TouchableOpacity>
                <Text style={styles.title_text}>Record Audio</Text>
            

            <View style={[styles.circle_icon_container, isRecording ? {borderColor: '#B9B9B9', borderWidth: '8px'} : {}]}>
                <AiTwotoneAudio size={130} color={'#2B8D8D'} style={styles.audio_icon}></AiTwotoneAudio>
            </View>

            <View style={styles.bottom_container}>
                {isRecording ? <Text style={styles.text}>To stop recording,</Text> : <Text style={styles.text}>To start recording your voice,</Text>}
                {isRecording ? <Text style={styles.text}>tap again</Text> : <Text style={styles.text}>tap button</Text>}
                <AiOutlineArrowDown size={30} color={'#2B8D8D'} style={{marginTop: 10}}></AiOutlineArrowDown>
                <TouchableOpacity
                    onPress={() => { toggleIsRecoding() }}
                >
                    <View style={styles.outter_circle}>
                        <View style={[styles.innerRect, isRecording ? {} : {borderRadius: "50%"}]}></View>
                    </View>
                </TouchableOpacity>
                <Text style={styles.record_time}>{recordTime}</Text>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    profile_container: {
        width: '100%',
        height: '100%',
        backgroundColor: "#F6F6F6",
        alignItems: "center",
        justifyContent: 'flex-start'
    },
    back_button: {
        position: 'absolute',
        left: '5%',
        top: '9%'
    },
    title_text: {
        position: 'absolute',
        left: '15%',
        top: '10%',
        fontWeight: '700',
        fontSize: 16,
        color: '#2B8D8D',
        justifyContent: 'flex-end'
    },
    text: {
        fontWeight: '700',
        fontSize: 16,
        color: '#2B8D8D',
        justifyContent: 'flex-end'
    },
    circle_icon_container: {
        top: "10vh",
        width: "50vw",
        height: "50vw",
        borderRadius: "50%",
        backgroundColor: "white",
        alignItems: "center",
        justifyContent: "center",
    },
    bottom_container: {
        width: "100%",
        top: "15vh",
        alignItems: "center",
    },
    outter_circle: {
        top: "1vh",
        width: "16vw",
        height: "16vw",
        borderRadius: "50%",
        backgroundColor: "white",
        alignItems: "center",
        justifyContent: "center",
        borderColor: '#B9B9B9',
        borderWidth: '3px',
    },
    innerRect: {
        width: "7vw",
        height: "7vw",
        backgroundColor: "red",
        alignItems: "center",
        justifyContent: "center",
    },
    record_time: {
        position: 'relative',
        top: 25,
    },
})

