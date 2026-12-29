import test from "node:test";
import assert from "node:assert/strict";
import { submit } from "./chrome.mjs";

test("wait for asynchronous upload before publishing", async () => {
  const calls = [];
  const responses = [{}, {uploadState: "IN_PROGRESS"},
    {lastAsyncUploadState: "SUCCEEDED"}, {state: "PENDING_REVIEW"}];
  await submit(async action => {
    calls.push(action);
    return responses.shift();
  }, Buffer.alloc(1), "1.6.0", async () => {});
  assert.deepEqual(calls, ["fetchStatus", "upload", "fetchStatus", "publish"]);
});

for (const responses of [
  [{submittedItemRevisionStatus: {state: "PENDING_REVIEW"}}],
  [{publishedItemRevisionStatus: {distributionChannels: [{crxVersion: "1.6.0"}]}}],
  [{}, {uploadState: "FAILED"}],
  [{}, {uploadState: "SUCCEEDED", crxVersion: "1.5.0"}],
]) {
  test("stop before publication " + JSON.stringify(responses.at(-1)), async () => {
    const calls = [];
    await assert.rejects(submit(async action => {
      calls.push(action);
      return responses[calls.length - 1];
    }, Buffer.alloc(1), "1.6.0"));
    assert.equal(calls.length, responses.length);
  });
}
