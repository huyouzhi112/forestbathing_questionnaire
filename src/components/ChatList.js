import React, { useState, useRef, useCallback } from 'react'
import { TouchableOpacity, TouchableWithoutFeedback, StyleSheet, View, TextInput, SafeAreaView, Text } from 'react-native'

export default function ChatList(props) {

    const onLoginPressed = async (e) => {
       
    }

    return (
        <View style={styles.chatlist_container}>
            <Text>This is chatlist page</Text>

        </View>
    )
}

const styles = StyleSheet.create({
    chatlist_container: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center",
    }

})

