/*
Copyright 2022 Splunk Inc.

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
*/

import { context } from '@opentelemetry/api';
import { suppressTracing } from '@opentelemetry/core';
import type { JsonValue, JsonObject } from 'type-fest';
import type { ExportOptions, Log, LogExporter } from './types';

export interface BatchLogProcessorConfig {
  scheduledDelayMillis?: number;
}

export class BatchLogProcessor {
  private logs: Log[] = [];
  scheduledDelayMillis: number;
  timeout: NodeJS.Timeout | undefined;
  exporter: LogExporter;
  lastBatchSent: number;

  constructor(exporter: LogExporter, config: BatchLogProcessorConfig) {
    this.scheduledDelayMillis = config?.scheduledDelayMillis || 5000;
    this.exporter = exporter;

    // Flush on visibilitychange/pagehide instead of the deprecated unload
    // event, which Chrome blocks via Permissions Policy and which makes the
    // page ineligible for the back/forward cache.
    // https://developer.chrome.com/docs/web-platform/deprecating-unload
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this._flushAll({ pageHiding: true });
      }
    });
    // pagehide fires before the visibility state changes to hidden, so this
    // flush must request keepalive itself instead of relying on the state.
    window.addEventListener('pagehide', () => {
      this._flushAll({ pageHiding: true });
    });
  }

  onLog(log: Log): void {
    this.logs.push(log);

    if (this.timeout === undefined) {
      this.timeout = setTimeout(() => {
        this.timeout = undefined;
        this._flushAll();
      }, this.scheduledDelayMillis);
    }
  }

  _flushAll(options?: ExportOptions): void {
    this.lastBatchSent = Date.now();

    context.with(suppressTracing(context.active()), () => {
      const logsToExport = this.logs.splice(0, this.logs.length);
      this.exporter.export(logsToExport, options);
    });
  }
}

export function convert(
  body: JsonValue,
  timeUnixNano: number,
  attributes?: JsonObject,
): Log {
  return {
    body,
    timeUnixNano,
    attributes,
  } as Log;
}
