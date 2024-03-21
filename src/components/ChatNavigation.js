import React from 'react'
import { TouchableOpacity, StyleSheet, View, Text, Image, TextInput } from 'react-native'
import { useParams, useHistory } from "react-router-dom"
  

export default function ChatNavigation(props) {
    let params = useParams()
    let history = useHistory()

    const handleClickUserPhoto = () => {
        console.log("click user photo")
        let url = "/video-conferencing-call/dashboard/" + params.userId + "/userProfile"
        history.push(url)
    }
    
    return (
        <View style={styles.header_container}>
            <View style={styles.photo_container}>
                <TouchableOpacity
                    style={styles.circle}
                    onPress={handleClickUserPhoto}
                >   
                    <Image
                    style={styles.photo}
                    source={{ uri: "/asset/user.png" }}
                />
                </TouchableOpacity>
            </View>
            <View>
                <Text style={{fontSize: 20, fontWeight: '700', marginTop: 22, marginLeft: 35}}>2RaceWithMe Chat</Text>
            </View>
            
            <TouchableOpacity
                onPress={()=>console.log("centivizer icon pressed")}
            >
                <Image
                    style={styles.centivizerIcon}
                    source={{ uri: "/asset/centivizer_logo.png" }}
                />
                <Text style={{fontSize: 11, fontWeight: '700', marginRight: 10}}>Centivizer</Text>
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    header_container: {
        width: '100%',
        height: '8%',
        backgroundColor: 'white',
        justifyContent: 'space-between',
        flexDirection: 'row',
    },
    photo_container: {
        top: "2vh",
        left: '4vw',
        position: 'relative',
    },
    photo: {
        width: "100%",
        height: "100%",
        borderRadius: "50%",
    },
    circle: {
        width: "5vh",
        height: "5vh",
        position: 'absolute',
    },
    headerText: {
        fontWeight: '700',
        fontSize: 20,
    },
    centivizerIcon: {
        width: '4.5vh',
        height: '3.5vh',
        marginLeft: 10,
        marginTop: 15

    },
})