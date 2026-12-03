import React, { memo, useMemo } from 'react';
import Styled from 'styled-components';

import { getDownloadFileData } from '~/utils';

const PreviewWrapper = Styled.div`
  padding: 16px 0;
`;

const TextArea = Styled.textarea`
  border: 1px solid ${(props) => props.theme.colors.section};
  padding: 16px;
  resize: vertical;
  width: 100%;
  min-height: 200px;
  font-size: 14px;
  font-family: ${(props) => props.theme.fonts.mono};
  color: ${(props) => props.theme.colors.black};
`;

const Preview = ({ rows, format, excludeFields }) => {
  const downloadData = useMemo(
    () => getDownloadFileData(rows, format, excludeFields),
    [rows, format, excludeFields]
  );

  return (
    <PreviewWrapper>
      <TextArea value={downloadData ? downloadData.data : ''} readOnly />
    </PreviewWrapper>
  );
};

export default memo(Preview);
