import React, { useState } from 'react'
import { Button, TouchableOpacity, StyleSheet, View, Picker, ProgressViewIOSComponent } from 'react-native'
import { Text } from 'react-native-paper'
import TextInput from '../helpers/TextInput'
import { usernameValidator } from '../helpers/usernameValidator'
import { passwordValidator } from '../helpers/passwordValidator'
import { login } from '../api-calls/user-api-calls'
import './login.css'

export default function Login(props) {
    const [usertype, setUsertype] = useState("EPAU")
    const [username, setUsername] = useState({ value: '', error: '' })
    const [password, setPassword] = useState({ value: '', error: '' })

    const onLoginPressed = async (e) => {
        e.preventDefault()
        const usernameError = usernameValidator(username.value)
        const passwordError = passwordValidator(password.value)
        if (usernameError || passwordError) {
            setUsername({ ...username, error: usernameError })
            setPassword({ ...password, error: passwordError })
            return
        }

        login(usertype, username.value, password.value)
            .then((data) => {
                alert("login successfully!")
                console.log("data:", data)
                props.setIsLoggedIn(true)
                props.setUsertype(usertype)
                props.history.push('/')
            })
            .catch(() => {
                alert("Error occur on login")
                console.log("Error occur on login")
            }
            )

    }

    const handleChange = (event) => {
        console.log("value:", event.target.value)
        setUsertype(event.target.value)
    }

    return (
        <div id='card'>
            <img src="/asset/centivizer_logo.png" id='logo' />
            <h1>2RaceWithMe<br></br>PWA Login</h1>
            <TextInput
                label="Username"
                returnKeyType="next"
                value={username.value}
                onChangeText={(text) => setUsername({ value: text, error: '' })}
                error={!!username.error}
                errorText={username.error}
            />
            <TextInput
                label="Password"
                returnKeyType="done"
                value={password.value}
                onChangeText={(text) => setPassword({ value: text, error: '' })}
                error={!!password.error}
                errorText={password.error}
                secureTextEntry
            />
            <div className="login-type-container">
                <label>
                    Login Type
                </label>
                <select value={usertype} onChange={handleChange}>
                    <option value="EPAU">EPAU</option>
                    <option value="resident">Resident</option>
                </select>
            </div>

            {/* <View style={styles.forgotPassword}>
                <TouchableOpacity
                    onPress={() => window.location = "/ResetPassword"}
                >
                    <Text style={styles.forgot}>Forgot your password?</Text>
                </TouchableOpacity>
            </View> */}
            <Button
                onPress={onLoginPressed}
                title="Login"
                accessibilityLabel="Login"
            />

            <View style={styles.row}>
                <Text>Don’t have an account? </Text>
                <TouchableOpacity onPress={() => window.location = "/Register"}
                >
                    <Text style={styles.link}>Sign up</Text>
                </TouchableOpacity>
            </View>
        </div>
    )
}

const styles = StyleSheet.create({
    forgotPassword: {
        width: '100%',
        alignItems: 'flex-end',
        marginBottom: 24,
    },
    row: {
        flexDirection: 'row',
        marginTop: 4,
    },
    forgot: {
        fontSize: 13,
    },
    link: {
        fontWeight: 'bold',
    },
    button: {
        height: "20"
    }
})