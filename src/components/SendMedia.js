import React, { useState, useEffect } from 'react'
import { TouchableOpacity, TouchableWithoutFeedback, StyleSheet, View, TextInput, SafeAreaView, Text, Image } from 'react-native'
import { AiOutlineLeft, AiOutlineSmile, AiTwotoneAudio, AiFillCaretRight, AiFillPlayCircle, AiFillPauseCircle } from "react-icons/ai";
// import ChatNavigation from "./ChatNavigation"
import { useLocation, useHistory } from "react-router-dom";
import { uploadFile } from "../api-calls/data-api-calls";

export default function SendMedia(props) {
    const [title, setTitle] = useState("")
    const [mediaType, setMediaType] = useState("audio")
    const [isPlaying, setIsPlaying] = useState(false)
    const [trackProgress, setTrackProgress] = useState(0);

    const toggle_playing_audio = () => {
        isPlaying ? pause() : play()
    }

    const play = () => {
        console.log("play audio")
        setIsPlaying(true)
    }

    const pause = () => {
        console.log("pause audio")
        setIsPlaying(false)
    }

    const location = useLocation();
    const history = useHistory();

    useEffect(() => {
        console.log("state:", location.state)
    }, [])

    const getUrl = () => {
        var URL = window.URL || window.webkitURL;
        var src = URL.createObjectURL(location.state.data);
        console.log('url:', src)
        return src
    }

    const handleUploadFile = () => {
        console.log('handle upload file')
        console.log("recipient type: ", location.state.recipientType)
        if (props.type === 'image') {
            console.log('upload image')
            handleUploadImage()
        } else if (props.type === 'video') {
            console.log('upload video')
            handleUploadVideo()
        } else if (props.type === 'audio') {
            console.log('upload audio')
            handleUploadAudio()
        }
    }

    const handleUploadImage = async() => {
        /* upload image to s3 bucket */
        let file = location.state.data

        if (!file) {
            alert("please upload image before submit");
            return;
        }

        console.log("upload images to s3 bucket");

        // uploading to s3 bucket
        let user_id = localStorage.getItem("_id");


        // upload images by loop over all pictures
        try {
            const recipientType = location.state.recipientType
            const recipientUnitId = location.state.recipientUnitId
            const recipientUserId = location.state.recipientUserId
        

            const upload_time = Date.now().toString();
            const filename = `${file.name.split(".")[0]}_${upload_time}.${file.name.split(".")[1]}`;
            const userType = localStorage.getItem('user_type');
            let filepath;
            if (recipientType == "resident") {
                filepath = `2racewithmePWA/public/images/${userType}/${user_id}/${recipientType}/${recipientUserId}/`
            } else if (recipientType == "unit") {
                filepath = `2racewithmePWA/public/images/${userType}/${user_id}/${recipientType}/${recipientUnitId}/`
            }

            const res = await uploadFile(
              file.type,
              filename,
              filepath,
              file,
              title,
              recipientUserId,
              recipientUnitId,
            );

            // console.log("res", res);
            history.goBack();
        } catch (e) {
            console.log(e);
        }

    }

    const handleUploadVideo = async () => {
        console.log("location", location.state)
        let file = location.state.data
        console.log('file data', file)
        // uploading to s3 bucket
        let userId = localStorage.getItem("_id");

        // upload video
        console.log("submit video to s3 bucket");
        try {
            const recipientType = location.state.recipientType
            const recipientUnitId = location.state.recipientUnitId
            const recipientUserId = location.state.recipientUserId
        
            const upload_time = Date.now().toString();
            const filename = `${file.name.split(".")[0]}_${upload_time}.${file.name.split(".")[1]}`
            const userType = localStorage.getItem('user_type');
            let filepath;
            if (recipientType == "resident") {
                filepath = `2racewithmePWA/public/${file.type.split("/")[0]}s/${userType}/${userId}/${recipientType}/${recipientUserId}/`
            } else if (recipientType == "unit") {
                filepath = `2racewithmePWA/public/${file.type.split("/")[0]}s/${userType}/${userId}/${recipientType}/${recipientUnitId}/`
            }
            const res = await uploadFile(file.type, filename, filepath, file, title, recipientUserId, recipientUnitId);
            console.log(res);
            if (res) {
                alert("upload file success!");
            } else {
                alert("upload file fail, please upload again!");
            }
            history.goBack();
        } catch (e) {
            console.log(e);
        }
    }

    const handleUploadAudio = async() => {
        let file = location.state.data
        if (!file) {
            console.log("no audio file")
            return 
        }

        console.log("audio file", file)

        // uploading to s3 bucket
        let userId = localStorage.getItem("_id");

        // upload audio
        console.log("upload audio to s3 bucket");
        try {
            const recipientType = location.state.recipientType
            const recipientUnitId = location.state.recipientUnitId
            const recipientUserId = location.state.recipientUserId

            const upload_time = Date.now().toString();
            const filename = `${upload_time}.mp3`
            console.log(filename);
            const userType = localStorage.getItem('user_type');
            let filepath;
            if (recipientType == "resident") {
                filepath = `2racewithmePWA/public/audios/${userType}/${userId}/${recipientType}/${recipientUserId}/`
            } else if (recipientType == "unit") {
                filepath = `2racewithmePWA/public/audios/${userType}/${userId}/${recipientType}/${recipientUnitId}/`
            }
            const fileType = "audio/mp3"
            console.log(location.state)
            console.log(filepath)
            const res = await uploadFile(fileType, filename, filepath, file, title, recipientUserId, recipientUnitId);
            console.log(res);
            if (res) {
                alert("upload audio success!");
            } else {
                alert("upload audio fail, please upload again!");
            }
            history.go(-2);
        } catch (e) {
            console.log(e);
        }
    }

    return (
        <View style={styles.profile_container}>
            {/* <ChatNavigation></ChatNavigation> */}
            <TouchableOpacity
                style={styles.back_button}
                onPress={() => history.goBack()}
            >
                <AiOutlineLeft size={30} color={'#2B8D8D'}></AiOutlineLeft>
            </TouchableOpacity>
            <Text style={styles.title_text}>Record Audio</Text>


            <View style={[styles.media_preview_container, (mediaType && mediaType == "audio") ? { flexDirection: "row" } : {}]}>
                {/* <TouchableOpacity onPress={() => { console.log("play audio"); toggle_playing_audio() }}>
                    {isPlaying ?
                        <AiFillPauseCircle size={35} color={'#2B8D8D'}></AiFillPauseCircle> : <AiFillPlayCircle size={35} color={'#2B8D8D'}></AiFillPlayCircle>}
                </TouchableOpacity>
                <input type="range" id="cowbell" name="cowbell" min="0" max="100" step="1"></input>
                <Text>0:00/0:53</Text> */}
                {
                    props.type === "audio" && <audio controls>
                        <source src={getUrl()} type="audio/mp3"></source>
                    </audio>
                }

                {
                    props.type === "video" &&
                    <video width="70%" height="100%" controls>
                        <source src={getUrl()} type="video/mp4"></source>
                    </video>
                }

                {props.type === "image" && <Image
                    style={styles.image}
                    source={getUrl()}
                />}
            </View>

            <View style={styles.bottom_container}>
                <AiOutlineSmile size={30} color={'#2B8D8D'} style={{ marginLeft: "10vw" }}></AiOutlineSmile>
                <View style={styles.inputContainer}>
                    <View style={styles.inputView}>
                        <TextInput
                            autoCapitalize="none"
                            autoCorrect={false}
                            autoComplete={false}
                            style={styles.inputText}
                            placeholder="Add a title"
                            placeholderTextColor="#737373"
                            autoCapitalize="none"
                            onChangeText={(val) => setTitle(val)}
                            value={title}
                        />
                    </View>
                    <TouchableOpacity
                        style={styles.inputButton}
                        onPress={() => { handleUploadFile() }}
                    >
                        <AiFillCaretRight size={30} color={'white'}></AiFillCaretRight>
                    </TouchableOpacity>
                </View>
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
    media_preview_container: {
        top: "10vh",
        width: '100%',
        height: '40vw',
        alignItems: "center",
        justifyContent: "center",
    },
    image: {
        height: '100%',
        width: '40%'
    },
    bottom_container: {
        width: "100%",
        top: "15vh",
        flexDirection: 'row'
    },
    inputContainer: {
        display: "flex",
        flexDirection: "row",
        flexGrow: 1
    },
    inputView: {
        width: '70%',
        borderTopLeftRadius: 30,
        borderBottomLeftRadius: 30,
        borderTopWidth: 2,
        borderLeftWidth: 2,
        borderBottomWidth: 2,
        borderColor: "#2B8D8D",
        height: 30,
        marginBottom: "3%",
        marginLeft: "2vw",
        justifyContent: "center",
    },
    inputButton: {
        width: '12%',
        borderTopRightRadius: 30,
        borderBottomRightRadius: 30,
        borderWidth: 2,
        borderColor: "#2B8D8D",
        backgroundColor: "#2B8D8D",
        height: 30,
        alignItems: "center",
    },
    inputText: {
        marginLeft: "2vw",
        color: "#2F2E2E",
        outlineStyle: 'none'
    },
})