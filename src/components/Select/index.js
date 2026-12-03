import React from 'react';
import styled from 'styled-components';

const StyledSelect = styled.select`
  cursor: pointer;
  width: 200px;
  padding: 0 .571em;
  font-size: 14px;
  background: #fff;
  border: 1px solid #ccc;
  border-bottom-color: #a3a3a3;
  border-radius: 4px;
  height: 35px;

  &:disabled {
    background: #eee;
    color: #777;
  }
`;

const Select = ({
  options = [], onChange, placeholder = 'Select...', disabled, value
}) => (
  <StyledSelect
    onChange={(evt) => onChange(evt.target.value)}
    disabled={disabled}
    value={value}
  >
    {options.length === 0 && <option value="default" disabled>{placeholder}</option>}
    {options.map((opt) => (
      <option value={opt} key={opt}>{opt}</option>
    ))}
  </StyledSelect>
);

export default Select;
