import React from 'react';
import { connect } from 'unistore/react';
import Styled from 'styled-components';

import SwapIcon from '../../../public/images/swap.svg';
import config from '~/config';
import maps from '~/maps';
import Actions from '~/state/Actions';
import FileHandler from '~/components/FileHandler';
import DataTable from '~/components/DataTable';
import Section from '~/components/Section';
import ButtonLight from '~/components/ButtonLight';
import Row from '~/components/Row';
import Column from '~/components/Column';
import ErrorBoundary from '~/components/ErrorBoundary';
import ErrorMessage from '~/components/ErrorMessage';
import Checkbox from '~/components/Checkbox';

const ButtonWrapper = Styled.div`
  display: ${(props) => (props.isVisible ? 'block' : 'none')};
  width: 8%;

  button {
    width: 100%;
  }
`;

const step = 0;

const SLOTS = [
  {
    slot: 'base',
    maps,
    dropText: 'ベースとなるファイルをドラッグ、またはクリックして選択してください',
    textareaPlaceholder: 'ベースとなるデータをコピペしてください'
  },
  {
    slot: 'merge',
    dropText: '結合させるファイルをドラッグ、またはクリックして選択してください',
    textareaPlaceholder: '結合させるデータをコピペしてください',
    tableStyle: { marginLeft: 'auto' }
  }
];

const FileChooserSection = ({
  base, merge, errors, setData, setError, swapData, toggleFirstRowHeader
}) => {
  const files = { base, merge };
  const hasData = (slot) => files[slot].data.rows.length > 0;

  return (
    <Section
      step={step}
      title={config.sections[step].title}
      subtitle={config.sections[step].subtitle}
    >
      <Row>
        {SLOTS.map(({ slot, dropText, textareaPlaceholder, maps: slotMaps }) => (
          <Column key={slot}>
            <FileHandler
              onChange={(fileData) => setData(slot, fileData)}
              onError={() => setError(slot)}
              fileName={files[slot].fileName}
              dropText={dropText}
              textareaPlaceholder={textareaPlaceholder}
              maps={slotMaps}
              isActive={slot === 'base' || hasData('base')}
            />
            {errors[slot] && (
              <ErrorMessage>
                ファイルを読み込めませんでした。JSON、CSV、GeoJSON、TopoJSONのいずれかの形式で、内容が正しいか確認してください。
              </ErrorMessage>
            )}
          </Column>
        ))}
      </Row>

      <Row>
        <Column style={{ textAlign: 'center' }}>
          ファイル 1
        </Column>
        <ButtonWrapper isVisible={hasData('base') && hasData('merge')}>
          <ButtonLight onClick={swapData}>
            <SwapIcon width={24} height={24} />
          </ButtonLight>
        </ButtonWrapper>
        <Column style={{ textAlign: 'center' }}>
          ファイル 2
        </Column>
      </Row>

      <Row isVisible={hasData('base') || hasData('merge')}>
        {SLOTS.map(({ slot, tableStyle }) => (
          <Column key={slot} isVisible={hasData(slot)} style={tableStyle}>
            <ErrorBoundary>
              <DataTable data={files[slot].data} />
            </ErrorBoundary>
            {files[slot].data.type === 'csv' && (
              <Checkbox
                style={{ marginTop: '8px' }}
                checked={files[slot].firstRowHeader}
                onChange={() => toggleFirstRowHeader(slot)}
                label="1行目が列名（ラベル）の場合、チェックを入れる"
              />
            )}
          </Column>
        ))}
      </Row>
    </Section>
  );
};

export default connect(
  ({ base, merge, errors }) => ({ base, merge, errors }),
  Actions
)(FileChooserSection);
