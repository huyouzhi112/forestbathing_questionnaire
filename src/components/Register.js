import React, { useState } from 'react'
import { Button, View, StyleSheet, TouchableOpacity } from 'react-native'
import { Text } from 'react-native-paper'

import TextInput from '../helpers/TextInput'
import { usernameValidator } from '../helpers/usernameValidator'
import { passwordValidator } from '../helpers/passwordValidator'
import { nameValidator } from '../helpers/nameValidator'
import { signup } from '../api-calls/user-api-calls'
import './login.css'
import { emailValidator } from '../helpers/emailValidator'

export default function RegisterScreen(props) {
  const [firstname, setFirstname] = useState({ value: '', error: '' })
  const [lastname, setLastname] = useState({ value: '', error: '' })
  const [email, setEmail] = useState({value: '', error: '' })
  const [username, setUsername] = useState({ value: '', error: '' })
  const [password, setPassword] = useState({ value: '', error: '' })

  const onSignUpPressed = async (e) => {
    e.preventDefault()
    const firstNameError = nameValidator(firstname.value)
    const lastNameError = nameValidator(lastname.value)
    const emailError = emailValidator(email.value)
    const usernameError = usernameValidator(username.value)
    const passwordError = passwordValidator(password.value)
    if (firstNameError || lastNameError || emailError || usernameError || passwordError) {
      setFirstname({ ...firstname, error: firstNameError })
      setLastname({ ...lastname, error: lastNameError })
      setEmail({...email, error: emailError })
      setUsername({ ...username, error: usernameError })
      setPassword({ ...password, error: passwordError })
    } else {
      let user = {
        first_name: firstname.value,
        last_name: lastname.value,
        email: email.value,
        username: username.value,
        password: password.value
      }
      /* sign up account and redirect to login page */
      try {
        const data = signup('EPAU', user)
        console.log("login res", data)
        if (data.user) {
          alert("sign up successfully!")
          console.log("sign up successfully!")
        }
      } catch {
        alert("Error occur on sign up new EPAU account!")
        console.log("Error occur on sign up new EPAU account!")
      }
      props.history.push('/Login')
    }
  }


  return (
    <div id='card'>
      <img src="/asset/centivizer_logo.png" id='logo' />
      <h1>2RaceWithMe<br></br>PWA Signup</h1>
      <TextInput
        label="First Name"
        returnKeyType="next"
        value={firstname.value}
        onChangeText={(text) => setFirstname({ value: text, error: '' })}
        error={!!firstname.error}
        errorText={firstname.error}
      />
      <TextInput
        label="Last Name"
        returnKeyType="next"
        value={lastname.value}
        onChangeText={(text) => setLastname({ value: text, error: '' })}
        error={!!lastname.error}
        errorText={lastname.error}
      />
      <TextInput
        label="Email"
        returnKeyType="next"
        value={email.value}
        onChangeText={(text) => setEmail({ value: text, error: '' })}
        error={!!email.error}
        errorText={email.error}
      />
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

      <Button
        onPress={onSignUpPressed}
        title="Sign Up"

        accessibilityLabel="Login"
      />


      <View style={styles.row}>
        <Text>Already have an account? </Text>
        <TouchableOpacity onPress={() => window.location = "/Login"}>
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
