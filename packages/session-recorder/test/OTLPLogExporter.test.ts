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

  const flushPromises = async () => {
    for (let i = 0; i < 5; i++) {
      await Promise.resolve();
    }
  };

  it('retries once without keepalive when a keepalive request is rejected', async () => {
    fetchMock.mockImplementationOnce(() => Promise.reject(new TypeError()));

    exportLogs({ pageHiding: true });
    await flushPromises();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][1].keepalive).toBe(true);
    expect(fetchMock.mock.calls[1][1].keepalive).toBe(false);
    expect(fetchMock.mock.calls[1][1].body).toBe(
      fetchMock.mock.calls[0][1].body,
    );
  });

  it('does not retry when the retry is rejected too', async () => {
    fetchMock.mockImplementation(() => Promise.reject(new TypeError()));

    exportLogs({ pageHiding: true });
    await flushPromises();

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does not retry a rejected request that was sent without keepalive', async () => {
    fetchMock.mockImplementation(() => Promise.reject(new TypeError()));

    exportLogs();
    await flushPromises();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
