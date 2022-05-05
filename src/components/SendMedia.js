import React, { useState, useEffect, useRef } from 'react'
import { TouchableOpacity, TouchableWithoutFeedback, StyleSheet, View, TextInput, SafeAreaView, Text, Image } from 'react-native'
import { AiOutlineLeft, AiOutlineSmile, AiTwotoneAudio, AiFillCaretRight, AiFillPlayCircle, AiFillPauseCircle } from "react-icons/ai";
// import ChatNavigation from "./ChatNavigation"
import { useLocation, useHistory } from "react-router-dom";
import { uploadFile } from "../api-calls/data-api-calls";
import { socket } from "../socket.js";

export default function SendMedia(props) {
    const location = useLocation();
    const history = useHistory();
    let inputTextRef = useRef(null);

    useEffect(() => {
        console.log("state:", location.state)
    }, [])

    const getUrl = () => {
        var URL = window.URL || window.webkitURL;
        var src = URL.createObjectURL(location.state.data);
        return src
    }

    const handleUploadFile = () => {
        if (props.type === 'image') {
            handleUploadImage()
        } else if (props.type === 'video') {
            handleUploadVideo()
        } else if (props.type === 'audio') {
            handleUploadAudio()
        }
    }

    const handleUploadImage = async () => {
        /* upload image to s3 bucket */
        let file = location.state.data

        if (!file) {
            alert("please upload image before submit");
            return;
        }

        // uploading to s3 bucket
        let user_id = localStorage.getItem("_id");
        let title = inputTextRef.current.value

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
            socket.emit("chat message", {
              fileName: filename,
              fileType: file.type,
              title,
              recipientUserId,
              recipientUnitId
            });

            history.goBack();
        } catch (e) {
            console.log(e);
        }

    }

    const handleUploadVideo = async () => {
        let file = location.state.data
        // uploading to s3 bucket
        let userId = localStorage.getItem("_id");
        let title = inputTextRef.current.value

        // upload video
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
            if (res) {
                alert("upload file success!");
                socket.emit("chat message", {
                  fileName: filename,
                  fileType: file.type,
                  title,
                  recipientUserId,
                  recipientUnitId
                });
            } else {
                alert("upload file fail, please upload again!");
            }
            history.goBack();
        } catch (e) {
            console.log(e);
        }
    }

    const handleUploadAudio = async () => {
        let file = location.state.data
        if (!file) {
            return
        }

        // uploading to s3 bucket
        let userId = localStorage.getItem("_id");
        let title = inputTextRef.current.value

        // upload audio
        try {
            const recipientType = location.state.recipientType
            const recipientUnitId = location.state.recipientUnitId
            const recipientUserId = location.state.recipientUserId

            const upload_time = Date.now().toString();
            const filename = `${upload_time}.mp3`
            const userType = localStorage.getItem('user_type');
            let filepath;
            if (recipientType == "resident") {
                filepath = `2racewithmePWA/public/audios/${userType}/${userId}/${recipientType}/${recipientUserId}/`
            } else if (recipientType == "unit") {
                filepath = `2racewithmePWA/public/audios/${userType}/${userId}/${recipientType}/${recipientUnitId}/`
            }
            const fileType = "audio/mp3"
            const res = await uploadFile(fileType, filename, filepath, file, title, recipientUserId, recipientUnitId);
            if (res) {
                alert("upload audio success!");
                socket.emit("chat message", {
                  fileName: filename,
                  fileType: file.type,
                  title,
                  recipientUserId,
                  recipientUnitId
                });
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
            <TouchableOpacity
                style={styles.back_button}
                onPress={() => history.goBack()}
            >
                <AiOutlineLeft size={30} color={'#237171'}></AiOutlineLeft>
            </TouchableOpacity>
            <Text style={styles.title_text}>Record {props.type}</Text>

            <View style={[styles.media_preview_container, (props.type && props.type == "audio") ? { flexDirection: "row" } : {}, (props.type && props.type == "video") ? { width: "53vh" } : { width: "80vw" }]}>
                {
                    props.type === "audio" && <audio controls>
                        <source src={getUrl()} type="audio/mp3"></source>
                    </audio>
                }

                {
                    props.type === "video" &&
                    <video width="100%" height="100%" controls>
                        <source src={getUrl()} type="video/mp4"></source>
                    </video>
                }

                {
                    props.type === "image" && <Image
                        style={styles.image}
                        source={getUrl()}
                    />
                }
            </View>

            <View style={styles.bottom_container}>
                <AiOutlineSmile size={30} color={'#237171'} style={{ marginLeft: "10vw" }}></AiOutlineSmile>
                <View style={styles.inputContainer}>
                    <View style={styles.inputView}>
                        <TextInput
                            ref={inputTextRef}
                            autoCapitalize="none"
                            autoCorrect={false}
                            autoComplete={false}
                            style={styles.inputText}
                            placeholder="Add a title"
                            placeholderTextColor="#737373"
                        />
                    </View>
                    <TouchableOpacity
                        style={styles.inputButton}
                        onPress={() => { 
                            handleUploadFile() 
                        }}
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
    media_preview_container: {
        top: "10vh",
        maxWidth: "80vw",
        height: '30vh',
        alignItems: "center",
        justifyContent: "center",
    },
    image: {
        flex: 1,
        height: '100%',
        width: '40%',
        resizeMode: 'contain',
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
        borderColor: "#237171",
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
        borderColor: "#237171",
        backgroundColor: "#237171",
        height: 30,
        alignItems: "center",
    },
    inputText: {
        marginLeft: "2vw",
        color: "#2F2E2E",
        outlineStyle: 'none'
    },
})