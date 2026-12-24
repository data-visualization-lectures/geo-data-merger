import React, { Component } from 'react';
import { connect } from 'unistore/react';

import config from '~/config';
import Section from '~/components/Section';
import ErrorMessage from '~/components/ErrorMessage';

// Keeps an unexpected error inside of the boundary, React would remove the whole page otherwise.
// The content is rendered again as soon as the state of the app or the content changes.
// With a "step" the message is shown below the title of that section.
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps, prevState) {
    // the new state can arrive before the parent passes on the new children
    const hasChanged = prevProps.appState !== this.props.appState
      || prevProps.children !== this.props.children;

    if (prevState.hasError && this.state.hasError && hasChanged) {
      this.setState({ hasError: false });
    }
  }

  render() {
    const { step, children } = this.props;

    if (!this.state.hasError) {
      return children;
    }

    const message = (
      <ErrorMessage>
        この部分を表示できませんでした。別のファイルを選択するか、ページを再読み込みしてください。
      </ErrorMessage>
    );

    if (step === undefined) {
      return message;
    }

    return (
      <Section
        step={step}
        title={config.sections[step].title}
        subtitle={config.sections[step].subtitle}
      >
        {message}
      </Section>
    );
  }
}

export default connect((state) => ({ appState: state }))(ErrorBoundary);
