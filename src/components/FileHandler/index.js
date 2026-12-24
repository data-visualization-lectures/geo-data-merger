import React, { memo } from 'react';
import Styled from 'styled-components';
import {
  Tab,
  Tabs,
  TabList,
  TabPanel
} from 'react-tabs';
import Dropzone from 'react-dropzone';

import FileIcon from 'react-feather/dist/icons/file';
import CloseIcon from 'react-feather/dist/icons/x';

import { parseFile } from '~/utils';
import CopyPasteTarget from './CopyPasteTarget';
import MapPicker from './MapPicker';

const StyledTabs = Styled(Tabs)`
  opacity: ${(props) => (props.$isActive ? 1 : 0.25)};
  pointer-events: ${(props) => (props.$isActive ? 'all' : 'none')};
`;

const TabContainer = Styled(TabList)`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;

  > .react-tabs__tab {
    padding: 8px 12px;
    background: transparent;
    cursor: pointer;
    font-weight: 700;
    font-size: 14px;

    &:hover, &--selected {
      background: ${(props) => props.theme.colors.section};
    }
  }
`;

const FileWrapper = Styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  background: white;
  padding: 16px;
  width: 200px;
  border: 1px solid #ccc;
  border-bottom-color: #a3a3a3;
  border-radius: 4px;
  position: relative;
`;

const Drop = Styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  background: #eee;
  padding: 32px;
  cursor: pointer;
`;

const CloseIconWrapper = Styled.div`
  position: absolute;
  right: -10px;
  top: -10px;
  background: ${(props) => props.theme.colors.interaction};
  border-radius: 50%;
  padding: 5px;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;

  &:hover {
    opacity: 0.8;
  }
`;

const FileName = Styled.div`
  font-size: 14px;
  margin-top: 10px;
`;

const ACCEPTED_EXTENSIONS = ['.geojson', '.csv', '.json', '.topojson'];

const FileHandler = ({
  onChange,
  onError,
  fileName,
  maps,
  isActive = true,
  dropText = 'ここにファイルをドロップしてください',
  textareaPlaceholder = 'ここにデータを貼り付けてください'
}) => {
  const loadText = (text, name) => {
    const result = parseFile(text);

    if (!result) {
      onError();
      return;
    }

    onChange({ ...result, fileName: name });
  };

  const onDrop = ([file]) => {
    if (!file) {
      onError();
      return;
    }

    const reader = new FileReader();
    reader.onload = () => loadText(reader.result, file.name);
    reader.onerror = () => onError();
    reader.readAsText(file);
  };

  const onDeleteFile = (evt) => {
    // keep the click from opening the file dialog of the surrounding dropzone
    evt.stopPropagation();
    onChange(null);
  };

  return (
    <StyledTabs $isActive={isActive}>
      <TabContainer>
        <Tab>ファイルのアップロード</Tab>
        <Tab>コピー&ペースト</Tab>
        {maps && <Tab>地図データ</Tab>}
      </TabContainer>
      <TabPanel>
        <Dropzone accept={ACCEPTED_EXTENSIONS} onDrop={onDrop} multiple={false}>
          {({ getRootProps, getInputProps }) => (
            <Drop {...getRootProps()}>
              <input {...getInputProps()} />
              {fileName ? (
                <FileWrapper>
                  <CloseIconWrapper onClick={onDeleteFile}>
                    <CloseIcon size={20} />
                  </CloseIconWrapper>
                  <FileIcon size={48} />
                  <FileName>{fileName}</FileName>
                </FileWrapper>
              ) : dropText}
            </Drop>
          )}
        </Dropzone>
      </TabPanel>
      <TabPanel>
        <CopyPasteTarget
          onChange={(evt) => loadText(evt.target.value, '')}
          placeholder={textareaPlaceholder}
        />
      </TabPanel>
      {maps && (
        <TabPanel>
          <MapPicker maps={maps} fileName={fileName} onChange={onChange} />
        </TabPanel>
      )}
    </StyledTabs>
  );
};

export default memo(FileHandler);
