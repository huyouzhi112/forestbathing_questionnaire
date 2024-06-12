export const email = (value) => {
  if (
    typeof value === "string" &&
    !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i.test(value)
  ) {
    return "Invalid email address";
  } else {
    return required(value);
  }
};

export const password = (value) => {
  if (!value) return "Required";
  if (value.length < 5) return "Password must be at least 5 characters long.";
};

export const phone = (value) => {
  if (!value) {
    return undefined;
  } else if (
    typeof value === "string" &&
    !/^(\+\d{1,2}\s)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}$/i.test(value)
  ) {
    return "Invalid phone number";
  } else {
    return undefined;
  }
};

export const confirmPassword = (password) => (value) =>
  password === value ? undefined : "Passwords do not match";

export const requireChecked = (value) => {
  if (!value || (Array.isArray(value) && value.length === 0)) {
    return "Required";
  }
};

export const positiveInt = (value) =>
  parseInt(value, 10) !== Number(value) || Number(value) <= 0
    ? "Must be a positive whole number"
    : undefined;

export const required = (value) =>
  value != null && value !== "" ? undefined : "Required";

export const age = (value) =>
  value > -1 && value < 200 ? positiveInt(value) : "Enter a valid age";
