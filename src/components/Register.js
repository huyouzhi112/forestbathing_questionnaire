import React, { useState } from 'react'
import {Button, View, StyleSheet, TouchableOpacity } from 'react-native'
import { Text } from 'react-native-paper'

import TextInput from '../helpers/TextInput'
import { emailValidator } from '../helpers/emailValidator'
import { passwordValidator } from '../helpers/passwordValidator'
import { nameValidator } from '../helpers/nameValidator'
import { postUser } from '../api-calls/user-api-calls'
import './login.css'

export default function RegisterScreen({  }) {
  const [name, setName] = useState({ value: '', error: '' })
  const [email, setEmail] = useState({ value: '', error: '' })
  const [password, setPassword] = useState({ value: '', error: '' })

  const onSignUpPressed = async (e) => {
    e.preventDefault()
    const nameError = nameValidator(name.value)
    const emailError = emailValidator(email.value)
    const passwordError = passwordValidator(password.value)
    if (emailError || passwordError || nameError) {
      setName({ ...name, error: nameError })
      setEmail({ ...email, error: emailError })
      setPassword({ ...password, error: passwordError })
    } else {
      /* sign up account and redirect to login page */
      console.log("sign up account")
      window.location = "/Login";
    }
  }
  

  return (
    <div id='card'>
      <img src="/asset/centivizer_logo.png" id='logo'/>
            <h1>2RaceWithMe<br></br>PWA Signup</h1>
      <TextInput
        label="Name"
        returnKeyType="next"
        value={name.value}
        onChangeText={(text) => setName({ value: text, error: '' })}
        error={!!name.error}
        errorText={name.error}
      />
      <TextInput
        label="Email"
        returnKeyType="next"
        value={email.value}
        onChangeText={(text) => setEmail({ value: text, error: '' })}
        error={!!email.error}
        errorText={email.error}
        autoCapitalize="none"
        autoCompleteType="email"
        textContentType="emailAddress"
        keyboardType="email-address"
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

          <Button
      onPress={onSignUpPressed}
      title="Sign Up"
      
      accessibilityLabel="Login"
    />
        

      <View style={styles.row}>
        <Text>Already have an account? </Text>
        <TouchableOpacity onPress={() =>window.location = "/Login"}>
          <Text style={styles.link}>Login</Text>
        </TouchableOpacity>
      </View>
    </div>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginTop: 4,
  },
  link: {
    fontWeight: 'bold',
  },
})
