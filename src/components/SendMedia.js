import React, { useState, useEffect } from 'react'
import { TouchableOpacity, TouchableWithoutFeedback, StyleSheet, View, TextInput, SafeAreaView, Text, Image } from 'react-native'
import { AiOutlineLeft, AiOutlineSmile, AiTwotoneAudio, AiFillCaretRight, AiFillPlayCircle, AiFillPauseCircle } from "react-icons/ai";
import ChatNavigation from "./ChatNavigation"

export default function RecordAudio(props) {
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

    return (
        <View style={styles.profile_container}>
            <ChatNavigation></ChatNavigation>
            <TouchableOpacity
                style={styles.back_button}
                onPress={() => { console.log("go back") }}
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
                    {/* <source src="horse.ogg" type="audio/ogg"> */}
                    </audio>
                }
                
                { props.type === "video" && <video width="70%" height="100%" controls>
                    {/* <source src="movie.mp4" type="video/mp4"> */}
                </video>
                }

                { props.type === "image" && <Image
                    style={styles.image}
                    source={{ uri: "/asset/user.png" }}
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
                        onPress={() => { console.log("send media")}}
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

