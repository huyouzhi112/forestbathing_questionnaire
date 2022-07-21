export function usernameValidator(username) {
    if (!username) return "Name can't be empty."
    if (!username.match(/^[0-9a-zA-Z]+$/)) return "Name can only have letters and/or numbers."
    return ''
}