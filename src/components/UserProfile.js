import React, { useState, useEffect } from 'react'
import { TouchableOpacity, TouchableWithoutFeedback, StyleSheet, View, TextInput, SafeAreaView, Text, Image } from 'react-native'
import { AiOutlineLeft, AiFillCamera } from "react-icons/ai";
import { useHistory } from "react-router-dom";
import { logout } from '../api-calls/user-api-calls'

export default function UserProfile(props) {
    const [name, setName] = useState("")
    const [relationship, setRelationship] = useState("")
    const [birthday, setBirthday] = useState("")
    const [description, setDescription] = useState("")
    const [jointime, setJointime] = useState("")
    const [status, setStatus] = useState("offline")
    
    let history = useHistory()
    

    useEffect(() => {
        // initialize the resident information
        // TODO: fetch from database
        setName("Brianna Nejati")
        setRelationship("Brenda's Granddaughter")
        setBirthday("1 January 1999")
        setDescription('"Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat."')
        setJointime("1 Octiber 2021")
        setStatus("online")
    })

    const onLogoutPressed = () => {
        console.log("logout button pressed")
        logout()
        history.push("/")
    }

    return (
        <View style={styles.profile_container}>
            <View style={styles.header_container}>
                <TouchableOpacity
                    onPress={()=>{history.goBack()}}
                >
                    <AiOutlineLeft size={30} color={'#2B8D8D'} style={{marginTop: 10}}></AiOutlineLeft>
                </TouchableOpacity>
                <View>
                    <Text style={{fontSize: 20, fontWeight: '700', marginTop: 14}}>My Profile</Text>
                </View>
                
                <TouchableOpacity
                    onPress={()=>console.log("centivizer icon pressed")}
                >
                    <Image
                        style={styles.centivizerIcon}
                        source={{ uri: "/asset/centivizer_logo.png" }}
                    />
                    <Text style={{fontSize: 12, fontWeight: '700'}}>Centivizer</Text>
                </TouchableOpacity>
                
            </View>


            <View style={styles.photo_container}>
                <Image
                    style={styles.photo}
                    source={{ uri: "/asset/user.png" }}
                />
                <TouchableOpacity
                    style={styles.circle}
                    onPress={onLogoutPressed}
                >   
                    <AiFillCamera size={20} color={'#2B8D8D'} ></AiFillCamera>
                </TouchableOpacity>
            </View>


            <View style={styles.resident_info_container}>
                <Text style={styles.name}>
                    {name}
                </Text>
                <Text style={styles.status}>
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

            <TouchableOpacity
                style={styles.logoutButton}
                onPress={onLogoutPressed}
            >
                <Text style={styles.logoutButtonText}>Logout</Text>
            </TouchableOpacity>

        </View>
    )
}

const styles = StyleSheet.create({
    profile_container: {
        width: '100%',
        height:'100%',
        backgroundColor: "#F6F6F6",
        alignItems: "center",
        justifyContent: 'flex-start'
    },
    header_container: {
        width: '100%',
        height: '8%',
        backgroundColor: 'white',
        justifyContent: 'space-between',
        flexDirection: 'row',
    },
    headerText: {
        fontWeight: '700',
        fontSize: 20,
    },
    centivizerIcon: {
        width: '4.5vh',
        height: '3.5vh',
        marginLeft: '30%',
        marginTop: 10
    },
    photo_container: {
        top: "2vh",
        position: 'relative'
    },
    photo: {
        width: "60vw",
        height: "60vw",
        borderRadius: "50%",
    },
    circle: {
        width: "8vw",
        height: "8vw",
        borderRadius: 100 / 2,
        position: 'absolute',
        bottom: "8%",
        left: "78%",
        backgroundColor: "white",
        borderColor: '#2B8D8D',
        borderWidth: 2,
        alignItems:'center',
        justifyContent: 'center'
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
        color: '#04CA47'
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
    },
    join_time: {
        marginTop: "2vh",
    },
    logoutButton: {
        marginTop: "20%",
        backgroundColor: "#2B8D8D",
        borderRadius: 30,
        paddingVertical: 10,
        paddingHorizontal: 12,
        width: "35%",
        alignItems: "center",
        alignSelf: "center",
        justifyContent: "center",
    },
    logoutButtonText: {
        fontSize: 20,
        fontWeight: "700",
        color: "white"
    },
})

