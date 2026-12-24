import React from 'react';
import ReactDOM from 'react-dom';
import { Provider } from 'unistore/react';
import { ThemeProvider } from 'styled-components';

import '@fontsource/roboto/latin-400.css';
import '@fontsource/roboto/latin-700.css';
import '@fontsource/roboto/latin-900.css';
import '@fontsource/roboto-mono/latin-400.css';

import Store from '~/state/Store';
import App from '~/pages/App';
import GlobalStyles from '~/styles/Global';
import theme from '~/styles/theme';
import installFileDropGuard from '~/utils/prevent-file-drop';

installFileDropGuard();

const root = document.createElement('div');
root.id = 'root';

ReactDOM.render(
  <Provider store={Store}>
    <ThemeProvider theme={theme}>
      <>
        <GlobalStyles />
        <App />
      </>
    </ThemeProvider>
  </Provider>,
  root
);

document.body.appendChild(root);
