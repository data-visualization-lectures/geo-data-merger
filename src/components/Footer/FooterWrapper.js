import Styled from 'styled-components';

export default Styled.div`
  .footer {
    padding: 0 16px 20px 16px;
    text-align: center;
    line-height: 1.35;
    max-width: 960px;
    margin: 0 auto;
    font-size: 13px;

    a {
      color: #222;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }

    hr {
      margin: 2em auto;
      width: 100%;
      max-width: 50%;
      height: 1px;
      border: none;
      background-color: #ddd;
    }

    &__top {
      max-width: 640px;
      padding: 0 15px;
      margin: auto;
      color: #9a9a9a;
      font-family: sans-serif;
    }

    &__source {
      margin-bottom: 1.5em;
    }
  }

  @media screen and (min-width: 375px) {
    .footer .footer__top {
      padding: 0 7%;
    }
  }

  @media screen and (min-width: 400px) {
    .footer .footer__top {
      font-size: 1.1em;
    }
  }

  @media screen and (min-width: 640px) {
    .footer {
      margin-top: 40px;
      padding-bottom: 40px;
      font-size: 14px;

      hr {
        margin: 3em auto;
        max-width: 300px;
      }
    }
  }

  @media screen and (min-width: 768px) {
    .footer {
      margin-top: 60px;
      padding-bottom: 60px;
    }
  }

  @media screen and (min-width: 960px) {
    .footer {
      margin-top: 80px;
      padding-bottom: 80px;

      .footer__top {
        padding: 0 60px;
      }
    }
  }
`;
