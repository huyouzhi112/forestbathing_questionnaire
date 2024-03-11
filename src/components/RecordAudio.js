import React, { useState, useEffect } from 'react'
import { TouchableOpacity, StyleSheet, View, Text } from 'react-native'
import { AiOutlineLeft, AiOutlineArrowDown, AiTwotoneAudio } from "react-icons/ai";
import { useHistory, useParams, useLocation } from "react-router-dom";
import useRecorder from "./useRecorder"

export default function RecordAudio(props) {
    const [recordTime, setRecordTime] = useState(0)
    const [intervalId, setInrervalId] = useState(null)
    let [audioData, audioBlob, isRecording, startRecording, stopRecording] = useRecorder();

    const history = useHistory()
    const params = useParams()
    const location = useLocation();

    useEffect(()=>{
        console.log("audio update", isRecording, audioData)
        if (isRecording === false && audioData && audioBlob) {
            console.log("push url")
            let url = `/video-conferencing-call/user/${params.userId}/chat/${params.recipientId}/sendMediaAudio`

            history.push({
                pathname: url,
                state: { 
                  data: audioBlob,
                  recipientType: location.state.recipientType,
                  recipientUnitId: location.state.recipientUnitId,
                  recipientUserId: location.state.recipientUserId
                }
              })
        }
    }, [audioData, audioBlob])


    const toggleIsRecord = () => {
        isRecording ? endRecord() : startRecord()
    }

    const startRecord = () => {
        console.log("start recording")

        startRecording()

        // count record time
        setRecordTime(0)
        let id = setInterval(function() {
            setRecordTime(previewTime => previewTime + 1)
        }, 1000);

        setInrervalId(id)
    }

    const endRecord = () => {
        console.log("end recording")

        stopRecording()

        if (intervalId) {
            clearInterval(intervalId)
        }

    }

    const formatTime = (sec_num) => {
        let hours   = Math.floor(sec_num / 3600);
        let minutes = Math.floor((sec_num - (hours * 3600)) / 60);
        let seconds = sec_num - (hours * 3600) - (minutes * 60);

        if (hours   < 10) {hours   = "0"+hours;}
        if (minutes < 10) {minutes = "0"+minutes;}
        if (seconds < 10) {seconds = "0"+seconds;}

        return hours+':'+minutes+':'+seconds;
    }

    return (
        <div style={{backgroundColor: "#F6F6F6", justifyContent: "flex-start", display: "flex", flexDirection: "column", alignItems: "center", width: "100%", height: "100%"}}>
          <View style={styles.profile_container}>
            {/* <ChatNavigation></ChatNavigation> */}
                <TouchableOpacity
                    style={styles.back_button}
                    onPress={() => { history.goBack() }}
                >
                    <AiOutlineLeft size={30} color={'#237171'} ></AiOutlineLeft>
                </TouchableOpacity>
                <Text style={styles.title_text}>Record Audio</Text>
            

            <View style={[styles.circle_icon_container, isRecording ? {borderColor: '#B9B9B9', borderWidth: '8px'} : {}]}>
                <AiTwotoneAudio size={130} color={'#237171'} style={styles.audio_icon}></AiTwotoneAudio>
            </View>

            <View style={styles.bottom_container}>
                {isRecording ? <Text style={styles.text}>To stop recording,</Text> : <Text style={styles.text}>To start recording your voice,</Text>}
                {isRecording ? <Text style={styles.text}>tap again</Text> : <Text style={styles.text}>tap button</Text>}
                <AiOutlineArrowDown size={30} color={'#237171'} style={{marginTop: 10}}></AiOutlineArrowDown>
                <TouchableOpacity
                    onPress={() => { toggleIsRecord() }}
                >
                    <View style={styles.outter_circle}>
                        <View style={[styles.innerRect, isRecording ? {} : {borderRadius: "50%"}]}></View>
                    </View>
                </TouchableOpacity>
                <Text style={styles.record_time}>{formatTime(recordTime)}</Text>
            </View>
          </View>
        </div>
    )
}

const styles = StyleSheet.create({
    profile_container: {
        width: '100%',
        height: 'calc(100vh - 92px)',
        backgroundColor: "#F6F6F6",
        alignItems: "center",
        justifyContent: 'flex-start'
    },
    back_button: {
        position: 'absolute',
        left: '10px',
        top: '15px'
    },
    title_text: {
        position: 'absolute',
        left: '40px',
        top: '20px',
        fontWeight: '700',
        fontSize: 16,
        color: '#237171',
        justifyContent: 'flex-end'
    },
    text: {
        fontWeight: '700',
        fontSize: 16,
        color: '#237171',
        justifyContent: 'flex-end'
    },
    circle_icon_container: {
        top: "10vh",
        width: "50vw",
        maxWidth: "300px",
        height: "50vw",
        maxHeight: "300px",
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
        maxWidth: "100px",
        height: "16vw",
        maxHeight: "100px",
        borderRadius: "50%",
        backgroundColor: "white",
        alignItems: "center",
        justifyContent: "center",
        borderColor: '#B9B9B9',
        borderWidth: '3px',
    },
    innerRect: {
        width: "7vw",
        maxWidth: "43px",
        height: "7vw",
        maxHeight: "43px",
        backgroundColor: "red",
        alignItems: "center",
        justifyContent: "center",
    },
    record_time: {
        position: 'relative',
        top: 25,
    },
})

