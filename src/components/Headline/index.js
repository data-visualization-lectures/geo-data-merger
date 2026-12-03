import React from 'react';
import Styled from 'styled-components';

import { media } from '~/styles/Utils';

const HeadlineWrapper = Styled.div`
  text-align: center;
  margin-bottom: 50px;
`;

const Title = Styled.h1`
  margin: 0;
  font-weight: 400;
  font-size: 40px;

  ${media.m`
    font-size: 60px;
  `}
`;

const Bold = Styled.span`
  font-weight: 900;
`;

const Subtitle = Styled.div`
  margin: 10px 0 8px 0;
  font-family: ${(props) => props.theme.fonts.mono};
`;

const Note = Styled.div`
  margin: 0 0 20px 0;
  font-size: 15px;
  line-height: 1.3;
`;

const Headline = () => (
  <HeadlineWrapper>
    <Title>(Geo) <Bold>DataMerger</Bold></Title>
    <Subtitle>データセットを結合するためのスモール・ツール。</Subtitle>
    <Note>
      <strong>ユーザーのデータをどこかのサーバへアップロードすることはありません。</strong>データはすべてはローカル内に留まります。
    </Note>
  </HeadlineWrapper>
);

export default Headline;
