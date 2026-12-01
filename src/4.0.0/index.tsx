import * as React from 'react';
import * as ReactDOM from 'react-dom/client';
// The version for BigBlueButton 4.0.0 to 4.0.4. style-loader injects it into
// <head> as soon as the bundle runs.
import './theme.css';
import MainComponent from '../main/component';

const uuid = document.currentScript?.getAttribute('uuid') || 'root';

const pluginName = document.currentScript?.getAttribute('pluginName') || 'plugin';

const root = ReactDOM.createRoot(document.getElementById(uuid));
root.render(
  <MainComponent {...{
    pluginUuid: uuid,
    pluginName,
  }}
  />,
);
