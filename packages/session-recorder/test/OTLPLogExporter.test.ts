import OTLPLogExporter from '../src/OTLPLogExporter';
import { convert } from '../src/BatchLogProcessor';

describe('OTLPLogExporter', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    fetchMock = jest.fn(() => Promise.resolve());
    (globalThis as any).fetch = fetchMock;
  });

  afterEach(() => {
    delete (globalThis as any).fetch;
  });

  const exportLogs = (options?: { pageHiding?: boolean }) => {
    const exporter = new OTLPLogExporter({
      beaconUrl: 'http://localhost/v1/logs',
      resource: { attributes: {} } as any,
    });
    exporter.export([convert('test-log', 1)], options);
    return fetchMock.mock.calls[0][1];
  };

  it('sends with keepalive when the page is hiding', () => {
    expect(exportLogs({ pageHiding: true }).keepalive).toBe(true);
  });

  it('sends without keepalive otherwise', () => {
    expect(exportLogs().keepalive).toBe(false);
  });
});
