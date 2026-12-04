import React, { useRef, useState } from 'react';
import Styled from 'styled-components';

import { parseFile } from '~/utils';

const Wrapper = Styled.div`
  background: ${(props) => props.theme.colors.section};
  padding: 16px;
  min-height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const MapSelect = Styled.select`
  cursor: pointer;
  width: 100%;
  max-width: 320px;
  padding: 0 .571em;
  font-size: 14px;
  background: #fff;
  border: 1px solid #ccc;
  border-bottom-color: #a3a3a3;
  border-radius: 4px;
  height: 35px;
`;

const Note = Styled.div`
  margin-top: 12px;
  width: 100%;
  max-width: 320px;
  font-size: 13px;
  line-height: 1.5;
  color: ${(props) => (props.$isError ? props.theme.colors.warning : props.theme.colors.black)};
  font-weight: ${(props) => (props.$isError ? 700 : 400)};
`;

const NONE = '';

// Lets the user pick one of the map files shipped with the tool instead of uploading one.
const MapPicker = ({ maps, fileName, onChange }) => {
  const [status, setStatus] = useState('idle');
  const [pendingId, setPendingId] = useState(NONE);
  // only the most recent request may update the state
  const lastRequest = useRef(0);

  const loaded = maps.find((map) => map.fileName === fileName);
  const selectedId = status === 'loading' ? pendingId : (loaded ? loaded.id : NONE);
  const selected = maps.find((map) => map.id === selectedId);

  const onSelect = async (id) => {
    lastRequest.current += 1;
    const request = lastRequest.current;
    const map = maps.find((d) => d.id === id);

    if (!map) {
      setStatus('idle');
      onChange(null);
      return;
    }

    setPendingId(id);
    setStatus('loading');

    try {
      const response = await fetch(map.url);

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const result = parseFile(await response.text());

      if (!result || !result.data.type) {
        throw new Error('The map file could not be parsed');
      }

      if (request === lastRequest.current) {
        setStatus('idle');
        onChange({ ...result, fileName: map.fileName, key: map.key });
      }
    } catch (error) {
      if (request === lastRequest.current) {
        setStatus('error');
      }
    }
  };

  return (
    <Wrapper>
      <MapSelect
        aria-label="地図データ"
        value={selectedId}
        onChange={(evt) => onSelect(evt.target.value)}
      >
        <option value={NONE}>地図データを選択してください</option>
        {maps.map((map) => (
          <option value={map.id} key={map.id}>{map.label}</option>
        ))}
      </MapSelect>
      {status === 'loading' && <Note>読み込み中...</Note>}
      {status === 'error' && (
        <Note $isError>地図データを取得できませんでした。時間をおいてもう一度お試しください。</Note>
      )}
      {status === 'idle' && selected && (
        <Note>
          {selected.hint}<br />
          結合するデータ側のコードは、桁数と先頭の 0 の有無を地図データに合わせてください。
        </Note>
      )}
    </Wrapper>
  );
};

export default MapPicker;
