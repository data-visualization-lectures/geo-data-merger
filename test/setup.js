import config from '../config.json';

// the app receives config.json as a global through webpack's ProvidePlugin
globalThis.config = config;
