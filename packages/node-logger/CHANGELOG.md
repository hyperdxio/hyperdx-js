# @hyperdx/node-logger

## 0.5.1

### Patch Changes

- c3fcab1: Deprecate the HyperDX SDKs. Use `@clickhouse/clickstack-browser` for browsers and `@clickhouse/clickstack-node` for Node.js; where neither covers a package, use the upstream OpenTelemetry SDKs. Each package's README names its replacement.

## 0.5.0

### Minor Changes

- aedb9ea: Upgrade all OpenTelemetry dependencies to latest versions (core/resources/sdk-trace-base/sdk-metrics to ^2.7.1, semantic-conventions to ^1.41.1, api to ^1.9.1). Migrates to v2 APIs: `resourceFromAttributes()` replaces `new Resource()`, updated semantic convention constants, updated resource detectors, and span processors passed via constructor options.

## 0.4.0

### Minor Changes

- 43aab55: feat + migration: Use Otel logs module

### Patch Changes

- 0073937: fix: adjust logs default send interval

## 0.4.0-next.1

### Patch Changes

- fix: adjust logs default send interval

## 0.4.0-next.0

### Minor Changes

- 43aab55: feat + migration: Use Otel logs module

## 0.3.2

### Patch Changes

- 50fc7ac: chore: bump axios to v1.6.8

## 0.3.2-next.0

### Patch Changes

- 50fc7ac: chore: bump axios to v1.6.8

## 0.3.1

### Patch Changes

- 2a69810: Export HyperDXLogger class to allow for custom loggers

## 0.3.0

### Minor Changes

- ebc8da6: chore: bump axios to v1.6.2

### Patch Changes

- ebc8da6: fix: capture zlib exception

## 0.3.0-next.0

### Minor Changes

- ebc8da6: chore: bump axios to v1.6.2

### Patch Changes

- ebc8da6: fix: capture zlib exception

## 0.2.9

### Patch Changes

- f7d004d: fix: hdx log ts in Date string format
- af4dccb: fix: pino logger timestamp bug

## 0.2.9-next.1

### Patch Changes

- f7d004d: fix: hdx log ts in Date string format

## 0.2.9-next.0

### Patch Changes

- af4dccb: fix: pino logger timestamp bug

## 0.2.8

### Patch Changes

- 07f0e71: fix: node-logger conflicts (init multiple times)

## 0.2.7

### Patch Changes

- 366e5c3: feat: add getCustomMeta option (pino + winston)

## 0.2.7-next.0

### Patch Changes

- 366e5c3: feat: add getCustomMeta option (pino + winston)

## 0.2.6

### Patch Changes

- 34d8d5e: feat: expose 'bufferSize', 'sendIntervalMs' and 'timeout' logger options

## 0.2.5

### Patch Changes

- 90da807: feat: add more logs for debugging
- 8863dab: style: reuse LOG_PREFIX

## 0.2.4

### Patch Changes

- 6a32017: chore: bump deps

## 0.2.4-next.0

### Patch Changes

- 6a32017: chore: bump deps

## 0.2.3

### Patch Changes

- 666372b: fix: axios esm import module issue

## 0.2.2

### Patch Changes

- 05f001b: style: log prefix

## 0.2.1

### Patch Changes

- chore: remove engines constraint

## 0.2.0

### Minor Changes

- 982587e: feat: add new internal logger with batch processing support

## 0.1.0

### Minor Changes

- 404afcd: fix: retry POST request + specify timeout

## 0.0.10

### Patch Changes

- b0c2a4c: fix: pino log parsing logic

## 0.0.9

### Patch Changes

- afe3bfd: feat: add pino transport

## 0.0.8

### Patch Changes

- 7bf4889: style: move internal logger class to a seprate file

## 0.0.7

### Patch Changes

- 6accd2a: doc: update git link (package.json)

## 0.0.6

### Patch Changes

- fix: move peers deps

## 0.0.5

### Patch Changes

- 65e6587: feat: nestjs custom logger + add README

## 0.0.4

### Patch Changes

- fix: move deps

## 0.0.3

### Patch Changes

- 6c6116f: feat: nestjs custom logger

## 0.0.2

### Patch Changes

- fix: internal property key

## 0.0.1

### Patch Changes

- release winston transport
