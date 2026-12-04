/* MOSS / 550W boot sequence for the DeepSeek Harness web client.
 *
 * The native splash (the "HARNESS / Loading plugins…" card) is covered by a
 * full-screen Shadow DOM overlay that plays the approved 550W animation while
 * the client boots. A click or any key press skips it, the soundtrack stops on
 * both exits, and a boot failure swaps in the FAIL STATE presentation.
 * The switches that used to live in the preview's bottom console now live under
 * Settings -> MOSS boot screen.
 *
 * GENERATED FILE - edit build/parts/*.js or the preview, then rebuild with
 * `node build/make-client.mjs`.
 */
window.__ModuleLoader__.load({
  id: '@local/moss-550w-boot',
  factory(require) {
    'use strict';
    const React = require('react');
    const h = React.createElement;

