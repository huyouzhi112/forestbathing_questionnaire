import React, { useState, useEffect, useContext } from 'react'
import { TouchableOpacity, StyleSheet, View, Text, Image } from 'react-native'
import { useHistory, useParams, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSolid, faVideo } from '@fortawesome/free-solid-svg-icons';
import { AiOutlineLeft } from "react-icons/ai";
import { SocketContext, OnlinesContext } from '../socket.js';

export default function ResidentProfile(props) {
    const [name, setName] = useState("")
    const [relationship, setRelationship] = useState("")
    const [birthday, setBirthday] = useState("")
    const [description, setDescription] = useState("")
    const [jointime, setJointime] = useState("")
    const [status, setStatus] = useState("offline")
    const [isOnline, setIsOnline] = useState(false)
    const onlines = useContext(OnlinesContext);

    let location = useLocation();

    useEffect(() => {
        // initialize the resident information
        // TODO: fetch from database
        console.log(location.state.recipient)
        setName(location.state.recipient.id)
        setRelationship("My Grandmother")
        setBirthday("1 January 1941")
        setDescription('"Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat."')
        setJointime("1 October 2021")
        setStatus("online")
    }, [])

    useEffect(() => {
        let isOnline = onlines.filter((element) => element.id == location.state.recipientId).length > 0 ? true : false;
        if (isOnline)
            setStatus("online")
        else
            setStatus("offline")
        setIsOnline(isOnline)
    }, [onlines])


    let params = useParams()
    let history = useHistory()

    return (
        <View style={styles.profile_container}>
            <View style={styles.photo_container}>
                <Image
                    style={styles.photo}
                    source={{ uri: "/asset/resident.png" }}
                />
                <View style={[styles.circle, isOnline ? { color: '#04CA47' } : { color: 'grey' }]} />
            </View>
            <View style={styles.resident_info_container}>
                <Text style={styles.name}>
                    {name}
                </Text>
                <Text style={[styles.status, isOnline ? { color: '#04CA47' } : { color: 'grey' }]}>
                    {status}
                </Text>
                <Text style={styles.relationship}>
                    {relationship}
                </Text>
                <Text style={styles.birthday}>
                    <Text style={{ fontWeight: "700" }}>Birthday: </Text>{birthday}
                </Text>
                <Text style={styles.description}>
                    {description}
                </Text>
                <Text style={styles.join_time}>
                    <Text style={{ fontWeight: "700" }}>User since: </Text>{jointime}
                </Text>
            </View>
            {isOnline &&
                <TouchableOpacity
                    onPress={() => (history.push({ pathname: `/video-conferencing-call/${localStorage.getItem('_id')}/chat/${params.userId}/videoCall` }))}
                >
                    <View style={styles.call_btn}>
                        <FontAwesomeIcon style={{ fontSize: "3rem" }} color={"#F6F6F6"} className='icon' icon={faVideo} />
                        <Text style={styles.call}>Video Call</Text>
                    </View>
                </TouchableOpacity>
        }

        </View>
    )
}

const styles = StyleSheet.create({
    profile_container: {
        width: '100%',
        height: "calc(100vh - 92px)",
        backgroundColor: "#F6F6F6",
        alignItems: "center",
        justifyContent: 'flex-start'
    },
    photo_container: {
        top: "2vh",
        position: 'relative'
    },
    photo: {
        width: "60vw",
        maxWidth: "200px",
        height: "60vw",
        maxHeight: "200px",
        borderRadius: "50%",
    },
    circle: {
        width: "8vw",
        maxWidth: "50px",
        height: "8vw",
        maxHeight: "50px",
        borderRadius: 100 / 2,
        position: 'absolute',
        bottom: "8%",
        left: "78%",
    },
    resident_info_container: {
        justifyContent: "center",
        alignItems: "center",
        top: "3vh",
        width: "80vw",
        textAlign: 'center',
        backgroundColor: 'transparent'
    },
    name: {
        fontSize: 28,
        fontWeight: "700",
    },
    status: {
        fontSize: 15,
    },
    relationship: {
        fontSize: 18,
        marginTop: "2vh",
        fontWeight: "700",
    },
    birthday: {
        marginTop: "2vh",
    },
    description: {
        marginTop: "2vh",
        maxWidth: 600
    },
    join_time: {
        marginTop: "2vh",
    },
    call_btn: {
        backgroundColor: "#2B8D8D",
        borderRadius: "30px",
        width: "40vw",
        height: "12vh",
        justifyContent: "center",
        alignItems: "center",
        padding: "2vh",
        marginTop: "6vh",
    },
    call: {
        fontWeight: "500",
        color: "#F6F6F6",
        fontSize: "150%",
    }
})

