import React from 'react';
import Styled from 'styled-components';

const CheckboxWrapper = Styled.div`
  margin-bottom: 8px;
  margin-right: 16px;
  font-weight: 700;
  font-family: ${(props) => props.theme.fonts.sans};
  display: flex;
  align-items: center;
  line-height: 1;

  input {
    margin-right: 8px;
    display: block;
  }
`;

const CheckboxLabel = Styled.label`
  display: block;
`;

/* eslint-disable react/jsx-props-no-spreading */
const Checkbox = ({
  checked, onChange, label, ...rest
}) => (
  <CheckboxWrapper {...rest}>
    <input
      type="checkbox"
      checked={checked}
      onChange={onChange}
    />
    <CheckboxLabel>{label}</CheckboxLabel>
  </CheckboxWrapper>
);

export default Checkbox;
