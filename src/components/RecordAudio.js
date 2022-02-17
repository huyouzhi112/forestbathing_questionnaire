import React, { useState, useEffect } from 'react'
import { TouchableOpacity, TouchableWithoutFeedback, StyleSheet, View, TextInput, SafeAreaView, Text, Image } from 'react-native'
import { AiOutlineLeft, AiOutlineArrowDown, AiTwotoneAudio } from "react-icons/ai";
import { useHistory, useParams } from "react-router-dom";
// import ChatNavigation from "./ChatNavigation"
import useRecorder from "./useRecorder"

export default function RecordAudio(props) {
    const [recordTime, setRecordTime] = useState(0)
    const [intervalId, setInrervalId] = useState(null)
    let [audioData, audioURL, isRecording, startRecording, stopRecording] = useRecorder();

    const history = useHistory()
    const params = useParams()

    useEffect(()=>{
        console.log("audio update", isRecording, audioData, audioURL)
        if (isRecording === false && audioData && audioURL) {
            console.log("push url")
            let url = `/user/${params.userId}/chat/${params.residentId}/sendMediaAudio`
            history.push(url, {data: audioData})
        }
    }, [audioData, audioURL])


    // useEffect(()=>{
        // if (isRecording) {
        //     let constraints = {audio: true}

        //     if (navigator.mediaDevices === undefined) {
        //         navigator.mediaDevices = {}
        //         navigator.mediaDevices.getUserMedia = function(constraints) {
        //             let getUserMedia = navigator.webkitGetUserMedia || navigator.mozGetUserMedia
        //             if (!getUserMedia) {
        //                 return Promise.reject(new Error('getUserMedia is not implemented in this browser'))
        //             }
        //             return new Promise((resolve, reject)=>{
        //                 getUserMedia.call(navigator, constraints, resolve, reject)
        //             })
        //         }
        //     } else {
        //         navigator.mediaDevices.enumerateDevices()
        //         .then(devices => {
        //             devices.forEach(device=>{
        //                 console.log(device.kind.toUpperCase(), device.label)
        //             })
        //         })
        //         .catch(err=>{
        //             console.log(err.name, err.message)
        //         })
        //     }

            // navigator.mediaDevices.getUserMedia(constraints)
            // .then(stream => {
            //     recorder = new MediaRecorder(stream)
                
            //     recorder.ondatavailable = (event) => {
            //         setChunks(pre => pre.push(event.data))
            //     }

            //     recorder.onstop = (event) => {
            //         console.log("chunks:", chunks)
            //         let blob = new Blob(chunks, {type: 'audio/mp4'})
            //         setChunks([])
            //         let AudioUrl = URL.createObjectURL(blob)
            //         console.log("url: ", AudioUrl)
                    // let url = `/user/${params.userId}/chat/${params.residentId}/sendMediaAudio`
                    // history.push(url)
            //     }
            //     console.log("recorder:", recorder)

            // })
            // .catch (err => {
            //     console.log(err.name, err.message)
            // })
    //     }
    // })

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
        <View style={styles.profile_container}>
            {/* <ChatNavigation></ChatNavigation> */}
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
                    onPress={() => { toggleIsRecord() }}
                >
                    <View style={styles.outter_circle}>
                        <View style={[styles.innerRect, isRecording ? {} : {borderRadius: "50%"}]}></View>
                    </View>
                </TouchableOpacity>
                <Text style={styles.record_time}>{formatTime(recordTime)}</Text>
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
        top: '5%'
    },
    title_text: {
        position: 'absolute',
        left: '15%',
        top: '6%',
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

