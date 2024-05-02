import React from "react";
import styled from "styled-components";
import { Field } from "formik";
import { COLORS, BREAK } from "../";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import OutlinedInput from "@mui/material/OutlinedInput";
import InputLabel from "@mui/material/InputLabel";
import FormControl from "@mui/material/FormControl";
import { default as MUIDatePicker } from "@mui/lab/DatePicker";
import RadioGroup, { useRadioGroup } from "@mui/material/RadioGroup";
import Radio from "@mui/material/Radio";
import FormControlLabel from "@mui/material/FormControlLabel";
import { Typography, FormHelperText } from "@mui/material";
import Grid from "@mui/material/Grid";
import { flexbox } from "@mui/system";

const Error = styled.div`
  color: ${COLORS.RED};
  font-size: 12px;
  margin: 5px 10px 0;
`;

export const LoginInput = ({
  id,
  name,
  label,
  type,
  disabled,
  endAdornment,
  fullWidth,
  multiline,
  maxRows,
  minRows,
  variant,
  placeholder,
  readOnly,
  startAdornment,
  sx,
  helperText,
  onChange,
  ...props
}) => (
  <Field name={name} {...props}>
    {({ field, form, meta }) => {
      const { touched, errors, values, handleChange } = form;
      return (
        <FormControl variant="outlined">
          <InputLabel htmlFor={field.name}>{label}</InputLabel>
          <OutlinedInput
            id={field.name}
            type={type}
            name={field.name}
            label={label}
            value={values[field.name]}
            onChange={!onChange ? handleChange : onChange}
            //   Everything under here are optional props
            disabled={disabled}
            endAdornment={endAdornment}
            fullWidth={fullWidth}
            multiline={multiline}
            maxRows={maxRows}
            minRows={minRows}
            variant={variant}
            placeholder={placeholder}
            readOnly={readOnly}
            startAdornment={startAdornment}
            sx={sx}
          />
          <FormHelperText>{helperText}</FormHelperText>
          {touched[field.name] && Boolean(errors[field.name]) && (
            <Error>{touched[field.name] && errors[field.name]}</Error>
          )}
        </FormControl>
      );
    }}
  </Field>
);

export const Input = ({
  id,
  name,
  label,
  type,
  disabled,
  endAdornment,
  fullWidth,
  multiline,
  maxRows,
  minRows,
  variant,
  placeholder,
  readOnly,
  startAdornment,
  sx,
  ...props
}) => (
  <Field name={name} {...props}>
    {({
      field, // { name, value, onChange, onBlur }
      form, // also values, setXXXX, handleXXXX, dirty, isValid, status, etc.
      meta,
    }) => {
      const { touched, errors, values, handleChange } = form;
      return (
        <TextField
          id={field.name}
          type={type}
          name={field.name}
          label={label}
          value={values[field.name]}
          onChange={handleChange}
          error={touched[field.name] && Boolean(errors[field.name])}
          helperText={touched[field.name] && errors[field.name]}
          //   Everything under here are optional props
          disabled={disabled}
          endAdornment={endAdornment}
          fullWidth={fullWidth}
          multiline={multiline}
          maxRows={maxRows}
          minRows={minRows}
          variant={variant}
          placeholder={placeholder}
          readOnly={readOnly}
          startAdornment={startAdornment}
          sx={sx}
        />
      );
    }}
  </Field>
);

export const Dropdown = ({
  id,
  name,
  label,
  options,
  variant,
  sx,
  placeholder,
  ...props
}) => (
  <Field name={name} {...props}>
    {({ field, form, meta }) => {
      const { values, handleChange, setFieldValue } = form;
      return (
        <FormControl variant="outlined">
          <InputLabel htmlFor={field.name}>{label}</InputLabel>
          <Select
            name={field.name}
            id={field.name}
            value={values[field.name]}
            label={label}
            variant={variant}
            sx={sx}
            placeholder={placeholder}
            onChange={handleChange}
          >
            {options.map((item) => (
              <MenuItem
                value={item.value}
                onClick={() => setFieldValue(field.name, item.value)}
                divider={<hr />}
                style={{ color: "#757575" }}
              >
                {item.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      );
    }}
  </Field>
);

export const MyRadioGroup = ({
  id,
  name,
  options,
  columns,
  radioLabelPostion,
}) => (
  <Field name={name}>
    {({ field, form, meta }) => {
      const { values, handleChange, setFieldValue } = form;
      console.log(radioLabelPostion);
      let formControlLabelSpacingMethod = "start";
      if (radioLabelPostion === "bottom") {
        formControlLabelSpacingMethod = "center";
      }
      return (
        <FormControl>
          <RadioGroup
            value={values.name}
            onChange={(event) => setFieldValue(field.name, event.target.value)}
          >
            <Grid container rowSpacing="6px" justifyContent={"space-between"}>
              {options.map((item1) => (
                <Grid
                  item
                  xs={12 / columns}
                  sx={{
                    display: "flex",
                    justifyContent: formControlLabelSpacingMethod,
                  }}
                >
                  <FormControlLabel
                    value={item1}
                    label={<Typography variant="body1">{item1}</Typography>}
                    control={
                      <Radio
                        size="small"
                        sx={{ padding: "0 9px", margin: "0" }}
                      />
                    }
                    labelPlacement={radioLabelPostion}
                  />
                </Grid>
              ))}
            </Grid>

            {/* <FormControlLabel value="second" label="Second" control={<Radio />}
                    /> */}
          </RadioGroup>
        </FormControl>
      );
    }}
  </Field>
);

const MUIField = styled(TextField)`
  > div {
    box-shadow: 4px 4px ${COLORS.SHADOW};
    border-radius: 8px;
    font-family: "Open Sans";
    input {
      padding: 11px 12px;
    }
    fieldset {
      border-color: ${COLORS.PRIMARY_LIGHT} !important;
    }
  }
`;

const FormikField = styled(Field)`
  background-color: ${({ disabled }) =>
    disabled ? COLORS.GREY_LIGHT : COLORS.WHITE};
  color: ${({ disabled }) => (disabled ? COLORS.GREY_DARK : COLORS.BLACK)};
  disabled ? COLORS.GREY_LIGHT : COLORS.WHITE};
  border: 2px solid ${COLORS.PRIMARY_LIGHT};
  box-shadow: 4px 4px ${COLORS.SHADOW};
  box-sizing: border-box;
  border-radius: 8px;
  width: ${({ fieldwidth }) => fieldwidth ?? "100%"};
  ${({ component }) => (component === "textarea" ? `height: 82px;` : "")}
  font-style: normal;
  font-weight: normal;
  font-size: 16px;
  line-height: 16px;
  padding: 10px 12px;
`;

export const DatePicker = (props) => (
  <div>
    <label
      htmlFor={props.name}
      id={props.name + "-label"}
      style={{ lineHeight: "24px", display: "block" }}
    >
      {props.label}
    </label>
    <FormikField {...props} name={props.name}>
      {(fieldProps) => <DatePickerComponent {...fieldProps} />}
    </FormikField>
  </div>
);

const DatePickerComponent = ({ field, form, ...props }) => {
  const { touched, errors, setFieldValue, setFieldTouched, values } = form;
  return (
    <>
      <MUIDatePicker
        id={field.name}
        value={values?.[field.name]}
        onChange={(value) => setFieldValue(field.name, value)}
        renderInput={(params) => (
          <TextField {...params} sx={{ width: "100%" }} />
        )}
        onOpen={() => setFieldTouched(field.name, true)}
        {...props}
      />
      {touched?.[field.name] && errors?.[field.name] && (
        <Error>{errors[field.name]}</Error>
      )}
    </>
  );
};

export const YearPicker = (props) => (
  <div>
    <label
      htmlFor={props.name}
      id={props.name + "-label"}
      style={{ lineHeight: "27px", display: "block" }}
    >
      {props.label}
    </label>
    <FormikField {...props} name={props.name}>
      {(fieldProps) => <YearPickerComponent {...fieldProps} />}
    </FormikField>
  </div>
);

const YearPickerComponent = ({ field, form, ...props }) => {
  const { touched, errors, setFieldValue, setFieldTouched, values } = form;
  return (
    <>
      <MUIDatePicker
        id={field.name}
        views={["year"]}
        value={values?.[field.name]}
        onChange={(value) => setFieldValue(field.name, value)}
        renderInput={(params) => (
          <TextField {...params} sx={{ width: "100%" }} />
        )}
        onOpen={() => setFieldTouched(field.name, true)}
        {...props}
      />
      {touched?.[field.name] && errors?.[field.name] && (
        <Error>{errors[field.name]}</Error>
      )}
    </>
  );
};
