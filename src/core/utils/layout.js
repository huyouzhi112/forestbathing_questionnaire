import React from "react";
import styled from "styled-components";

const StyledDiv = styled.div`
  width: 1px;
  height: 1px;
  padding-top: ${({ y }) => y}px;
  padding-left: ${({ x }) => x}px;
  display: ${({ x }) => (x ? "inline-block" : "block")};
`;

const StyledRowDivider = styled.div`
  width: 100%;
  height: 5px;
  color: white;
`;

export const Spacer = ({ x = 0, y = 0 }) => <StyledDiv x={x} y={y} />;
export const RowDivider = <StyledRowDivider />;

export const VStack = (props) => <Stack {...props} direction="column" />;
export const HStack = (props) => <Stack {...props} direction="row" />;

export const getPadding = (padding: Padding) => {
  if (typeof padding === "number") {
    return `${padding}px`;
  }

  if (typeof padding === "object") {
    const top = padding.top ?? 0;
    const right = padding.right ?? 0;
    const bottom = padding.bottom ?? 0;
    const left = padding.left ?? 0;
    return `${top}px ${right}px ${bottom}px ${left}px`;
  }

  return "0";
};

const Stack = styled.div`
  padding: ${(props) => getPadding(props.padding)};
  display: flex;
  flex-direction: ${(props) => props.direction};
  align-items: ${(props) => props.alignment ?? "stretch"};
  justify-content: ${(props) => props.justification ?? "start"};
  flex-basis: ${(props) =>
    typeof props.flexBasis === "number"
      ? `${props.flexBasis}px`
      : props.flexBasis ?? "auto"};
  width: ${(props) =>
    typeof props.width === "number"
      ? `${props.width}px`
      : props.width ?? "auto"};
  height: ${(props) =>
    typeof props.height === "number"
      ? `${props.height}px`
      : props.height ?? "auto"};
  min-width: ${(props) =>
    typeof props.minWidth === "number"
      ? `${props.minWidth}px`
      : props.minWidth ?? "none"};
  max-width: ${(props) =>
    typeof props.maxWidth === "number"
      ? `${props.maxWidth}px`
      : props.maxWidth ?? "none"};
  min-height: ${(props) =>
    typeof props.minHeight === "number"
      ? `${props.minHeight}px`
      : props.minHeight ?? "none"};
  max-height: ${(props) =>
    typeof props.maxHeight === "number"
      ? `${props.maxHeight}px`
      : props.maxHeight ?? "none"};

  text-align: ${(props) => props.textAlignment ?? "inherit"};
  flex-wrap: ${(props) => props.wrap ?? "nowrap"};

  > *:not(:last-child) {
    ${(props) =>
      props.direction === "column"
        ? `margin-bottom: ${props.gap ?? 0}px;`
        : `margin-right: ${props.gap ?? 0}px;`}
  }

  ${({ breakpoint, direction, gap }) =>
    breakpoint
      ? `@media ${breakpoint.media} {
      flex-direction: ${direction === "row" ? "column" : "row"};
      > *:not(:last-child) {
        ${
          direction === "row" && breakpoint.gap
            ? `margin-bottom: ${breakpoint.gap ?? 0}px;
            margin-right: 0;`
            : `margin-right: ${breakpoint.gap ?? 0}px; 
            margin-bottom: 0;`
        }
      }
    }`
      : ""}
`;
