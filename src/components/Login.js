import React, { useState, useRef } from 'react'
import { TouchableOpacity, TouchableWithoutFeedback, StyleSheet, View, TextInput } from 'react-native'
import { Text } from 'react-native-paper'
import { usernameValidator } from '../helpers/usernameValidator'
import { passwordValidator } from '../helpers/passwordValidator'
import { login } from '../api-calls/user-api-calls'
import './login.css'
import AddToHomeScreen from "a2hs.js";
import { DropDownList } from "@progress/kendo-react-dropdowns";

export default function Login(props) {
    const [username, setUsername] = useState({ value: '', error: '' })
    const [password, setPassword] = useState({ value: '', error: '' })
    const usernameRef = useRef()
    const passwordRef = useRef()

    const loginUserTypes = ['EPAU', 'admin'];
    const [selectedUserType, setSelectedUserType] = useState(loginUserTypes[0]);

    const onLoginPressed = async (e) => {
        e.preventDefault()
        const usernameError = usernameValidator(username.value)
        const passwordError = passwordValidator(password.value)

        if (usernameError || passwordError) {
            if (usernameError) {
                setUsername({ value: '', error: usernameError })
                setPassword({ value: '', error: passwordError })
            }
            if (passwordError) {
                setUsername({ value: '', error: usernameError })
                setPassword({ value: '', error: passwordError })
            }
            return
        }

        login(selectedUserType, username.value, password.value)
            .then((data) => {
                setUsername({ value: '', error: '' })
                setPassword({ value: '', error: '' })
                // Do not need this option because after login, setIsLoggedIn is true then it will be redirect by the PublicRoute
                // const url = `/user/${data.user.id}/chatMenu`
                // props.history.push(url)
                props.setIsLoggedIn(true)
            })
            .catch((error) => {
                alert(`Error occur on login`)
                console.log(error)
            }
            )
    }

    return (
        <View style={styles.login_container}>
            {AddToHomeScreen({
                brandName: "2RaceWithMe",
                fontFamily: "Tahoma, sans-serif",
                backgroundColor: "#237171",
                color: "white",
                htmlContent: "Install <strong>2RaceWithMe</strong> on your device: tap share and <strong>Add to Home Screen</strong> ↓",
            })}
            <TouchableWithoutFeedback
                onPress={() => setUsername({ value: username.value, error: '' })}
            >
<<<<<<< HEAD
                 <View style={styles.inputView}>
                <TextInput
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete={false}
                    style={styles.inputText}
                    placeholder={ username.error === '' ? "User ID" : username.error}
                    placeholderTextColor={ username.error === '' ? "#6C6C6C" : "#FF0000"}
                    onChangeText={(val) => setUsername({ value: val, error: '' })}
                    value={username.value}
                    ref={usernameRef}
                />
=======
                <View style={styles.inputView}>
                    <TextInput
                        autoCapitalize="none"
                        autoCorrect={false}
                        autoComplete={false}
                        style={styles.inputText}
                        placeholder={username.error === '' ? "Username" : username.error}
                        placeholderTextColor={username.error === '' ? "#6C6C6C" : "#FF0000"}
                        autoCapitalize="none"
                        onChangeText={(val) => setUsername({ value: val, error: '' })}
                        value={username.value}
                        ref={usernameRef}
                    />
>>>>>>> 9b8a89deefba8c9aa93a76fc2a902e09cf2481e7
                </View>
            </TouchableWithoutFeedback>

            <TouchableWithoutFeedback
                onPress={() => setPassword({ value: password.value, error: '' })}
            >
<<<<<<< HEAD
            <View style={styles.inputView}>
                <TextInput
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete={false}
                    style={styles.inputText}
                    placeholder={ password.error === '' ? "Password" : password.error}
                    placeholderTextColor={ password.error === '' ? "#6C6C6C" : "#FF0000"}
                    secureTextEntry={true}
                    onChangeText={(val) => setPassword({ value: val, error: '' })}
                    value={password.value}
                    ref={passwordRef}
                />
            </View>
=======
                <View style={styles.inputView}>
                    <TextInput
                        autoCapitalize="none"
                        autoCorrect={false}
                        autoComplete={false}
                        style={styles.inputText}
                        placeholder={password.error === '' ? "Password" : password.error}
                        placeholderTextColor={password.error === '' ? "#6C6C6C" : "#FF0000"}
                        autoCapitalize="none"
                        secureTextEntry={true}
                        onChangeText={(val) => setPassword({ value: val, error: '' })}
                        value={password.value}
                        ref={passwordRef}
                    />
                </View>
>>>>>>> 9b8a89deefba8c9aa93a76fc2a902e09cf2481e7
            </TouchableWithoutFeedback>

            <DropDownList
              className='input-user-type'
              data={loginUserTypes}
              defaultValue={selectedUserType}
              onChange={e => setSelectedUserType(e.value)}
              title="input user type"
            />

            <TouchableOpacity
                onPress={() => console.log('forgot')}
                style={styles.forgotContainer}
            >
                <Text style={styles.forgotPassText}> Forgot password?</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.loginButton}
                onPress={onLoginPressed}
            >
                <Text style={styles.loginButtonText}>Login</Text>
            </TouchableOpacity>

            <View style={styles.bottomLinkContainer}>
                <Text>Don’t have an account? </Text>
                <TouchableOpacity onPress={() => window.location = "/Register"}
                >
                    <Text style={styles.link}>Make a new account</Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    login_container: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center",
    },
    inputView: {
        width: "80%",
        maxWidth: "460px",
        borderRadius: 7,
        borderWidth: 2,
        borderColor: "#237171",
        height: 35,
        marginBottom: "2vh",
        justifyContent: "center",
        alignItems: "center",
        top: 30,
    },
    inputText: {
        width: '90%',
        color: "#2F2E2E",
        outlineStyle: 'none'
    },
    forgotContainer: {
        top: "5vh",
        width: "80%",
        maxWidth: "460px",
    },
    forgotPassText: {
        color: "#237171",
        textDecorationLine: 'underline',
        fontWeight: "700"
    },
    forgot: {
        fontSize: 13,
    },
    loginButton: {
        marginTop: "10vh",
        backgroundColor: "#237171",
        borderRadius: 30,
        paddingVertical: 10,
        paddingHorizontal: 12,
        width: "35%",
        maxWidth: "200px",
        alignItems: "center",
        alignSelf: "center",
        justifyContent: "center",
    },
    loginButtonText: {
        fontSize: 20,
        fontWeight: "700",
        color: "white"
    },
    bottomLinkContainer: {
        marginTop: "5vh",
        alignItems: "center",
    },
    link: {
        fontWeight: 'bold',
        color: "#237171",
        textDecorationLine: 'underline',
    }
})