import React, { useState, useRef} from 'react'
import { TouchableOpacity, TouchableWithoutFeedback, View, StyleSheet, TextInput } from 'react-native'
import { Text } from 'react-native-paper'

import { login, inviteRegister } from '../api-calls/user-api-calls'
import './login.css'
import { emailValidator } from '../helpers/emailValidator'
import { usernameValidator } from '../helpers/usernameValidator'
import { passwordValidator } from '../helpers/passwordValidator'
import { DropDownList } from "@progress/kendo-react-dropdowns";

export default function RegisterScreen(props) {
  const [email, setEmail] = useState({ value: '', error: '' })
  const [username, setUsername] = useState({ value: '', error: '' })
  const [password, setPassword] = useState({ value: '', error: '' })
  const usernameRef = useRef()
  const passwordRef = useRef()

  const loginUserTypes = ['system'];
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
            alert("You have successfully logged in")
            // window.location.reload()
        })
        .catch((error) => {
            alert(`Error occur on login`)
            console.log(error)
        }
        )
  }

  const token = localStorage.getItem('token')
  const user_type = localStorage.getItem('user_type')

  // Uncomment to check the user type 
  // console.log("token is: ", token)
  // console.log("user Type is: ", user_type)

  const onSignUpPressed = async (e) => {
    if (!token || user_type !== 'system') {
      alert("Please login using the system account first!")
      return
    }
    
    e.preventDefault()
    const emailError = emailValidator(email.value)
    console.log(email.username)

    if (emailError) {
      setEmail({ value: '', error: emailError })
      return
    } else {
      let user = {
        email: email.value,
      }

      // Call the API for admin invitation
      inviteRegister(user)
          .then(() => {
            alert("Invite successfully!")
          }
        )
          .catch(() => {
            alert("Error occur when inviting the new admin account!")
          }
        )
    }
  }

  if (!token || user_type !== 'system'){
    return (
      <div className="landing-container">
        <img
          alt=""
          src="/asset/centivizer_logo.png"
          className="landing-logo"
        />
        <div className="title">Centivizer</div>
        <div className="introduction">2RaceWithMe Admin Invitation</div>
      
        <View style={styles.signup_container}>
          <TouchableWithoutFeedback
            onPress={() => setUsername({ value: username.value, error: '' })}
          >
            <View style={styles.inputView}>
              <TextInput
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete={false}
                style={styles.inputText}
                placeholder={username.error === '' ? "Username" : username.error}
                placeholderTextColor={username.error === '' ? "#6C6C6C" : "#FF0000"}
                onChangeText={(val) => setUsername({ value: val, error: '' })}
                value={username.value}
                ref={usernameRef}
              />
            </View>
          </TouchableWithoutFeedback>

          <TouchableWithoutFeedback
            onPress={() => setPassword({ value: password.value, error: '' })}
          >
            <View style={styles.inputView}>
                <TextInput
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete={false}
                    style={styles.inputText}
                    placeholder={password.error === '' ? "Password" : password.error}
                    placeholderTextColor={password.error === '' ? "#6C6C6C" : "#FF0000"}
                    secureTextEntry={true}
                    onChangeText={(val) => setPassword({ value: val, error: '' })}
                    value={password.value}
                    ref={passwordRef}
                />
            </View>
          </TouchableWithoutFeedback>

          <DropDownList
            className='input-user-type'
            data={loginUserTypes}
            defaultValue={selectedUserType}
            onChange={e => setSelectedUserType(e.value)}
            title="input user type"
          />

          <TouchableOpacity
            style={styles.signupButton}
            onPress={onLoginPressed}
          >
            <Text style={styles.signupButtonText}>Login</Text>
          </TouchableOpacity>

          <View style={styles.bottomLinkContainer}>
            <Text>Already have an account? </Text>
            <TouchableOpacity onPress={() => window.location = "/video-conferencing-call/"}>
              <Text style={styles.link}>Login instead</Text>
            </TouchableOpacity>
          </View>
        </View>
      </div>
    )
  }
  else{
    return (
      <div className="landing-container">
        <img
          alt=""
          src="/asset/centivizer_logo.png"
          className="landing-logo"
        />
        <div className="title">Centivizer</div>
        <div className="introduction">2RaceWithMe Admin Invitation</div>
      
        <View style={styles.signup_container}>
          <TouchableWithoutFeedback
              onPress={() => setEmail({value: email.value, error: ''})}
          >
            <View style={styles.inputView}>
              <TextInput
                autoCapitalize="none"
                autoCorrect={false}
                style={styles.inputText}
                placeholder={ email.error === '' ? "Email" : email.error}
                placeholderTextColor={ email.error === '' ? "#6C6C6C" : "#FF0000"}
                onChangeText={(val) => setEmail({ value: val, error: '' })}
                value={email.value}
              />
            </View>
          </TouchableWithoutFeedback>

          <TouchableOpacity
            style={styles.signupButton}
            onPress={onSignUpPressed}
          >
            <Text style={styles.signupButtonText}>Invite</Text>
          </TouchableOpacity>


          <View style={styles.bottomLinkContainer}>
            <Text>Already have an account? </Text>
            <TouchableOpacity onPress={() => window.location = "/video-conferencing-call/"}>
              <Text style={styles.link}>Login instead</Text>
            </TouchableOpacity>
          </View>
        </View>
      </div>
    )
  }
}

const styles = StyleSheet.create({
  signup_container: {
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
    width: "90%",
    color: "#2F2E2E",
    outlineStyle: 'none'
  },
  signupButton: {
    marginTop: "8vh",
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
  signupButtonText: {
    fontSize: 20,
    fontWeight: "700",
    color: "white"
  },
  bottomLinkContainer: {
    marginTop: "5vh",
    alignItems: "center",
    marginBottom: "5vh"
  },
  link: {
    fontWeight: 'bold',
    color: "#237171",
    textDecorationLine: 'underline',
  }
})
