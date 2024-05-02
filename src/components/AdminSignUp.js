import React, { useState } from 'react'
import { TouchableOpacity, TouchableWithoutFeedback, View, StyleSheet, TextInput } from 'react-native'
import { Text } from 'react-native-paper'

import { usernameValidator } from '../helpers/usernameValidator'
import { passwordValidator } from '../helpers/passwordValidator'
import { nameValidator } from '../helpers/nameValidator'
import { unitIdValidator } from '../helpers/unitIdValidator'
import { signup, vertifyToken, inviteRegister } from '../api-calls/user-api-calls'
import './login.css'
import { emailValidator } from '../helpers/emailValidator'
import { useLocation } from "react-router-dom";

export default function RegisterScreen(props) {
  const [firstname, setFirstname] = useState({ value: '', error: '' })
  const [lastname, setLastname] = useState({ value: '', error: '' })
  const [email, setEmail] = useState({ value: '', error: '' })
  const [username, setUsername] = useState({ value: '', error: '' })
  const [password, setPassword] = useState({ value: '', error: '' })
  const [unitId, setUnitId] = useState({ value: '', error: '' })

  const onSignUpPressed = async (e) => {
    e.preventDefault()
    const firstNameError = nameValidator(firstname.value)
    const lastNameError = nameValidator(lastname.value)
    const emailError = emailValidator(email.value)
    const usernameError = usernameValidator(username.value)
    const passwordError = passwordValidator(password.value)
    const unitIdError = unitIdValidator(unitId.value)
    console.log(email.username, password)
    if (firstNameError || lastNameError || emailError || usernameError || passwordError || unitIdError) {
      setPassword({ ...password, error: passwordError })
      if (firstNameError) { 
        setFirstname({ value: '', error: firstNameError })
      }
      if (lastNameError) {
        setLastname({ value: '', error: lastNameError })
      }
      if (emailError) {
        setEmail({ value: '', error: emailError })
      }
      if (usernameError) {
        setUsername({ value: '', error: usernameError })
      }
      if (passwordError) {
        setPassword({ value: '', error: passwordError })
      }
      if (unitIdError) {
        setUnitId({ value: '', error: unitIdError })
      }
      return
    } else {
      let user = {
        first_name: firstname.value,
        last_name: lastname.value,
        email: email.value,
        username: username.value,
        password: password.value,
        unitId: unitId.value
      }

      signup('admin', user)
        .then(() => {
          alert("sign up successfully!")
          props.history.push('/video-conferencing-call/')
        }
        )
        .catch((e) => {
          alert(e.message)
          alert("Error occur on sign up new admin account!")
        }
        )
    }
  }

  const useQuery = () => {
    return new URLSearchParams(useLocation().search);
  }

  const handleInvalid = () => {
    alert("Invalid or expired Link, please contact centivizer")
    window.location = '/video-conferencing-call/'
  }

  // Check if the query string is valid
  const query = useQuery();
  const queryString = query.get('id');

  if (queryString == null) {
    handleInvalid()
  }

  // Send to back-end and 
  // check if the query string is valid
  vertifyToken({token: queryString})
          .then(() => {
          }
        )
          .catch(() => {
            handleInvalid()
          }
        )

  return (
    <div className="landing-container">
      <img
        alt=""
        src="/asset/centivizer_logo.png"
        className="landing-logo"
      />
      <div className="title">Centivizer</div>
      <div className="introduction">2RaceWithMe Admin SignUp</div>
  
      <View style={styles.signup_container}>
        <TouchableWithoutFeedback
                onPress={() => setFirstname({value: firstname.value, error: ''})}
        >
          <View style={styles.inputView}>
            <TextInput
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.inputText}
              placeholder={ firstname.error === '' ? "First Name" : firstname.error}
              placeholderTextColor={ firstname.error === '' ? "#6C6C6C" : "#FF0000"}
              onChangeText={(val) => setFirstname({ value: val, error: '' })}
              value={firstname.value}
            />
           </View>
        </TouchableWithoutFeedback>

        <TouchableWithoutFeedback
                onPress={() => setLastname({value: lastname.value, error: ''})}
        >
          <View style={styles.inputView}>
            <TextInput
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.inputText}
              placeholder={ lastname.error === '' ? "Last Name" : lastname.error}
              placeholderTextColor={ lastname.error === '' ? "#6C6C6C" : "#FF0000"}
              onChangeText={(val) => setLastname({ value: val, error: '' })}
              value={lastname.value}
            />
          </View>
        </TouchableWithoutFeedback>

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

        <TouchableWithoutFeedback
                onPress={() => setUsername({value: username.value, error: ''})}
            >
        <View style={styles.inputView}>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.inputText}
            placeholder={ username.error === '' ? "Username" : username.error}
            placeholderTextColor={ username.error === '' ? "#6C6C6C" : "#FF0000"}
            onChangeText={(val) => setUsername({ value: val, error: '' })}
            value={username.value}
          />
        </View>
        </TouchableWithoutFeedback>

        <TouchableWithoutFeedback
                onPress={() => setUnitId({value: unitId.value, error: ''})}
            >
        <View style={styles.inputView}>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.inputText}
            placeholder={ unitId.error === '' ? "Unit ID" : unitId.error}
            placeholderTextColor={ unitId.error === '' ? "#6C6C6C" : "#FF0000"}
            onChangeText={(val) => setUnitId({ value: val, error: '' })}
            value={unitId.value}
          />
        </View>
        </TouchableWithoutFeedback>

        <TouchableWithoutFeedback
                onPress={() => setPassword({value: password.value, error: ''})}
            >
        <View style={styles.inputView}>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.inputText}
            placeholder={ password.error === '' ? "Password" : password.error}
            placeholderTextColor={ password.error === '' ? "#6C6C6C" : "#FF0000"}
            secureTextEntry={true}
            onChangeText={(val) => setPassword({ value: val, error: '' })}
            value={password.value}
          />
        </View>
        </TouchableWithoutFeedback>

        <TouchableOpacity
          style={styles.signupButton}
          onPress={onSignUpPressed}
        >
          <Text style={styles.signupButtonText}>Sign up</Text>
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
