import React, { useEffect, useState } from 'react';
import Styled from 'styled-components';
import { connect } from 'unistore/react';

import config from '~/config';
import { mergedDataSelector, isBaseDataGeo, outputFileNameSelector } from '~/state/Selectors';
import { downloadFile, isGeoFormat } from '~/utils';
import Actions from '~/state/Actions';

import Section from '~/components/Section';
import Select from '~/components/Select';
import Button from '~/components/Button';
import Checkbox from '~/components/Checkbox';
import Preview from '~/components/Preview';
import ErrorMessage from '~/components/ErrorMessage';

const DownloadWrapper = Styled.div`
  display: flex;
  flex-direction: column;
`;

const DownloadButton = Styled(Button)`
  width: 200px;
`;

const DownloadButtonWrapper = Styled.div`
  background: ${(props) => props.theme.colors.section};
  padding: 16px;
  margin-top: 16px;
  display: flex;
  justify-content: center;
`;

const CheckboxWrapper = Styled.div`
  background: ${(props) => props.theme.colors.section};
  padding: 16px;
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 16px;
`;

const SectionDownload = Styled(Section)`
  margin-bottom: 0;
`;

const step = 2;

const DownloadSection = ({
  mergedData, downloadFormat, excludeFields, baseIsGeo, outputFileName,
  setDownloadFormat, toggleExcludeField
}) => {
  const [hasSaveError, setHasSaveError] = useState(false);
  const { rows, columns } = mergedData;
  const hasData = rows.length > 0;
  const formats = config.downloadFormats.filter((format) => baseIsGeo || !isGeoFormat(format));

  useEffect(() => setHasSaveError(false), [rows, downloadFormat, excludeFields]);

  const onSave = () => {
    try {
      downloadFile(rows, downloadFormat, excludeFields, outputFileName);
      setHasSaveError(false);
    } catch (e) {
      setHasSaveError(true);
    }
  };

  return (
    <SectionDownload
      step={step}
      title={config.sections[step].title}
      subtitle={config.sections[step].subtitle}
      isActive={hasData}
    >
      {hasData && (
        <CheckboxWrapper>
          {columns.map((column) => (
            <Checkbox
              key={column}
              checked={!excludeFields.includes(column)}
              onChange={() => toggleExcludeField(column)}
              label={column}
            />
          ))}
        </CheckboxWrapper>
      )}
      <DownloadWrapper>
        <Select
          options={hasData ? formats : []}
          placeholder="形式を選択してください"
          onChange={setDownloadFormat}
          disabled={!hasData}
          value={downloadFormat || 'default'}
        />
        {hasData && (
          <Preview rows={rows} format={downloadFormat} excludeFields={excludeFields} />
        )}
        <DownloadButtonWrapper>
          <DownloadButton
            disabled={!hasData}
            onClick={onSave}
          >
            保存
          </DownloadButton>
        </DownloadButtonWrapper>
        {hasSaveError && (
          <ErrorMessage>
            ファイルを保存できませんでした。別の形式を選択するか、ファイルの内容を確認してください。
          </ErrorMessage>
        )}
      </DownloadWrapper>
    </SectionDownload>
  );
};

export default connect((state) => ({
  mergedData: mergedDataSelector(state),
  downloadFormat: state.downloadFormat,
  excludeFields: state.excludeFields,
  baseIsGeo: isBaseDataGeo(state),
  outputFileName: outputFileNameSelector(state)
}), Actions)(DownloadSection);
