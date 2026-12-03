import React from 'react';

import FooterWrapper from './FooterWrapper';

const Footer = () => (
  <FooterWrapper>
    <footer className="footer">
      <hr />
      <div className="footer__top">
        <div className="footer__source">
          Geo Data Merger は、CSV・JSON・GeoJSON・TopoJSON ファイルのデータを結合するための<a target="_blank" href="https://github.com/funkeinteraktiv/geo-data-merger" rel="noopener noreferrer">オープンソースのツール</a>です。
        </div>
        <div className="footer__source">
          <a target="_blank" href="https://twitter.com/funkeinteraktiv" rel="noopener noreferrer">Funke Interaktiv</a> と <a target="_blank" href="https://webkid.io/" rel="noopener noreferrer">webkid</a> によるプロジェクトです。<a target="_blank" href="https://www.dataviz.jp/" rel="noopener noreferrer">Dataviz.JP</a> が一部を改変しています。
        </div>
        <div className="footer__source">
          Geo Data Merger（2018年12月18日）<br />
          原版の<a href="https://funkeinteraktiv.github.io/impressum-datenschutz/imprint.html" target="_blank" rel="noopener noreferrer">運営者情報</a> / <a href="https://funkeinteraktiv.github.io/impressum-datenschutz/privacy.html" target="_blank" rel="noopener noreferrer">プライバシーポリシー</a>
        </div>
      </div>
    </footer>
  </FooterWrapper>
);

export default Footer;
