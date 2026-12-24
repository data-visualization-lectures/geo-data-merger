import React, { memo, useMemo } from 'react';
import Styled from 'styled-components';

import { getDownloadFileData } from '~/utils';
import ErrorMessage from '~/components/ErrorMessage';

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

const Note = Styled.div`
  margin-top: 8px;
  font-size: 13px;
  color: ${(props) => props.theme.colors.darkgray};
`;

// a textarea gets sluggish with megabytes of text, and nobody reads that much
const MAX_PREVIEW_LENGTH = 20000;

// returns null if the data can not be converted to the format
function getPreviewText(rows, format, excludeFields) {
  try {
    const downloadData = getDownloadFileData(rows, format, excludeFields);
    return downloadData ? downloadData.data : '';
  } catch (e) {
    return null;
  }
}

const Preview = ({ rows, format, excludeFields }) => {
  const text = useMemo(
    () => getPreviewText(rows, format, excludeFields),
    [rows, format, excludeFields]
  );

  if (text === null) {
    return (
      <PreviewWrapper>
        <ErrorMessage>
          この形式に変換できませんでした。別の形式を選択するか、ファイルの内容を確認してください。
        </ErrorMessage>
      </PreviewWrapper>
    );
  }

  const isTruncated = text.length > MAX_PREVIEW_LENGTH;

  return (
    <PreviewWrapper>
      <TextArea value={isTruncated ? text.slice(0, MAX_PREVIEW_LENGTH) : text} readOnly />
      {isTruncated && (
        <Note>
          プレビューは先頭の {MAX_PREVIEW_LENGTH.toLocaleString('ja-JP')} 文字だけを表示しています。保存されるファイルにはすべてのデータが含まれます。
        </Note>
      )}
    </PreviewWrapper>
  );
};

export default memo(Preview);
