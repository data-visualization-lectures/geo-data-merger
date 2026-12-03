import React, { PureComponent } from 'react';
import Styled from 'styled-components';

const HeaderWrapper = Styled.header`
  padding: 8px 16px;

  a {
    display: flex;
    align-items: center;
    text-decoration: none;
    color: ${(props) => props.theme.colors.black}
    font-weight: 300;
    }

  a:hover, a:visited, a:active {
    color: inherit;  
   }

  span {
    margin-left: 1em;
    }

  }
`;

class Header extends PureComponent {
  render() {
    return (
      <HeaderWrapper>
      </HeaderWrapper>
    );
  }
}

export default Header;
