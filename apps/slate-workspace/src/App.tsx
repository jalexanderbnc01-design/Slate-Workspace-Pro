/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SlateWorkspaceApp } from './components/workspace/SlateWorkspaceApp';

export default function App() {
  return (
    <div className="w-screen h-screen overflow-hidden bg-[#111214]">
      <SlateWorkspaceApp />
    </div>
  );
}

