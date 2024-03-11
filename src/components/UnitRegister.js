import React, { useState } from 'react'
import { TouchableOpacity, TouchableWithoutFeedback, View, StyleSheet, TextInput } from 'react-native'
import { Text } from 'react-native-paper'

import { unitIdValidator } from '../helpers/unitIdValidator'
import { phoneValidator } from '../helpers/phoneValidator'
import { registerUnit } from '../../public/static/data'
import './login.css'
import { emailValidator } from '../helpers/emailValidator'

export default function RegisterScreen(props) {
  const [email, setEmail] = useState({ value: '', error: '' })
  const [phone, setPhone] = useState({ value: '', error: '' })
  const [unitId, setUnitId] = useState({ value: '', error: '' })
  let userId = localStorage.getItem("_id")

  const onSignUpPressed = async (e) => {
    e.preventDefault()
    const emailError = emailValidator(email.value)
    const phoneError = phoneValidator(phone.value)
    const unitIdError = unitIdValidator(unitId.value)
    if (emailError || phoneError || unitIdError) {
      if (emailError) {
        setEmail({ value: '', error: emailError })
      }
      if (phoneError) {
        setPhone({ value: '', error: phoneError })
      }
      if (unitIdError) {
        setUnitId({ value: '', error: unitIdError })
      }
      return
    } else {

    registerUnit(email.value, phone.value, unitId.value, userId)
      .then(() => {
        alert("Add unit successfully!");
        window.location = "/video-conferencing-call/"
        }
      )
      .catch((error) => {
        alert(error)
        alert("Error occur on adding new unit!")
        }
      )
    }
  }
  
  return (
    <div className="landing-container">
      <img
        alt=""
        src="/asset/centivizer_logo.png"
        className="landing-logo"
      />
      <div className="title">Unit Register for admin user:</div>
      <div className="title">{userId}</div>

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

        <TouchableWithoutFeedback
                onPress={() => setPhone({value: phone.value, error: ''})}
            >
        <View style={styles.inputView}>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.inputText}
            placeholder={ phone.error === '' ? "Phone" : phone.error}
            placeholderTextColor={ phone.error === '' ? "#6C6C6C" : "#FF0000"}
            onChangeText={(val) => setPhone({ value: val, error: '' })}
            value={phone.value}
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

        <TouchableOpacity
          style={styles.signupButton}
          onPress={onSignUpPressed}
        >
          <Text style={styles.signupButtonText}>Register</Text>
        </TouchableOpacity>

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
