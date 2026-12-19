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

import type { Resource } from '@opentelemetry/resources';
import { gzipSync } from 'fflate';
import type { JsonArray, JsonObject, JsonValue } from 'type-fest';

import * as proto from './opentelemetry/proto/logs/v1/logs';
import type { AnyValue } from './opentelemetry/proto/common/v1/common';
import { ExportOptions, Log } from './types';
import { VERSION } from './version';

interface OTLPLogExporterConfig {
  headers?: Record<string, string>;
  beaconUrl: string;
  resource: Resource;
  debug?: boolean;
}

const defaultHeaders = {
  'Content-Type': 'application/x-protobuf',
  'Content-Encoding': 'gzip',
};

const LogsData = proto.LogsData;

function isArray(value: JsonValue): value is JsonArray {
  return Array.isArray(value);
}

function isObject(value: JsonValue): value is JsonObject {
  return !!value && typeof value === 'object' && !isArray(value);
}

function convertToAnyValue(value: JsonValue): AnyValue {
  if (isObject(value)) {
    return {
      kvlistValue: {
        values: Object.entries(value).map(([key, value]) => ({
          key,
          value: convertToAnyValue(value),
        })),
      },
    };
  }

  if (isArray(value)) {
    return {
      arrayValue: {
        values: value.map((value) => convertToAnyValue(value)),
      },
    };
  }

  if (typeof value === 'string') {
    return {
      stringValue: value,
    };
  }

  if (typeof value === 'number') {
    return {
      doubleValue: value,
    };
  }

  if (typeof value === 'boolean') {
    return {
      boolValue: value,
    };
  }

  // never
  return {};
}

// TODO: should use opentelemetry logs exporter instead (https://github.com/open-telemetry/opentelemetry-js/tree/main/experimental/packages/exporter-logs-otlp-proto)
export default class OTLPLogExporter {
  config: OTLPLogExporterConfig;

  constructor(config: OTLPLogExporterConfig) {
    this.config = config;
  }

  constructLogData(logs: Log[]): proto.LogsData {
    return {
      resourceLogs: [
        {
          resource: {
            attributes: convertToAnyValue(
              this.config.resource?.attributes || {},
            )?.kvlistValue?.values,
          },
          scopeLogs: [
            {
              scope: { name: 'rum.rr-web', version: VERSION },
              logRecords: logs.map((log) => ({
                body: convertToAnyValue(log.body),
                timeUnixNano: log.timeUnixNano * 1000000,
                attributes: convertToAnyValue(log.attributes || {}).kvlistValue
                  ?.values,
              })),
            },
          ],
        },
      ],
    };
  }

  export(logs: Log[], options?: ExportOptions): void {
    if (logs.length === 0) {
      return;
    }

    const logsData = this.constructLogData(logs);
    if (this.config.debug) {
      console.log('otlp request', logsData);
    }
    const buffer = LogsData.encode(logsData).finish();
    const compressed = gzipSync(buffer);

    const updatedHeaders = this.config.headers
      ? Object.assign({}, defaultHeaders, this.config.headers)
      : defaultHeaders;

    // keepalive lets the request outlive the page on pagehide/visibility
    // flushes, but its body limit is 64 KiB, so guard on the payload size.
    const keepalive =
      options?.pageHiding === true && compressed.byteLength < 65536;

    const send = (keepalive: boolean) =>
      fetch(this.config.beaconUrl, {
        method: 'POST',
        body: compressed,
        headers: updatedHeaders,
        keepalive,
      });

    send(keepalive)
      .catch((error) => {
        // In-flight keepalive requests share a 64 KiB budget per origin, so
        // the browser can reject this one when other exports are pending.
        // The logs are already off the queue, so retry once without
        // keepalive rather than drop them while the page is still alive.
        if (keepalive) {
          return send(false);
        }
        throw error;
      })
      .catch(() => {
        // TODO remove this once we have ingest with correct cors headers
      });
  }
}
