import React, { useState } from 'react'
import { Button, View, StyleSheet, TouchableOpacity } from 'react-native'
import { Text } from 'react-native-paper'

import TextInput from '../helpers/TextInput'
import { emailValidator } from '../helpers/emailValidator'
import { passwordValidator } from '../helpers/passwordValidator'
import { nameValidator } from '../helpers/nameValidator'
import { signup } from '../api-calls/user-api-calls'
import './login.css'

export default function RegisterScreen(props) {
  const [firstname, setFirstname] = useState({ value: '', error: '' })
  const [lastname, setLastname] = useState({ value: '', error: '' })
  const [username, setUsername] = useState({ value: '', error: '' })
  const [password, setPassword] = useState({ value: '', error: '' })

  const onSignUpPressed = async (e) => {
    e.preventDefault()
    const firstNameError = nameValidator(firstname.value)
    const lastNameError = nameValidator(lastname.value)
    const usernameError = emailValidator(username.value)
    const passwordError = passwordValidator(password.value)
    if (firstNameError || lastNameError || usernameError || passwordError) {
      setFirstname({ ...firstname, error: firstNameError })
      setLastname({ ...lastname, error: lastNameError })
      setUsername({ ...username, error: usernameError })
      setPassword({ ...password, error: passwordError })
    } else {
      let user = {
        firstName: firstname,
        lastname: lastname,
        username: username,
        password: password
      }
      /* sign up account and redirect to login page */
      const data = signup('EPAU', user)
      /* TODO: check sign up success or not, pop message, and redirect to login 
      or friends list, depending on the backend implementation */

      /* TODO: database sequelize schema need more information, where to set it if someone sign up new user */
      console.log("sign up account")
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
