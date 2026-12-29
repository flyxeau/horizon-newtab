import { readFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
import { pathToFileURL } from "node:url";

export async function submit(request, zip, version, wait = sleep) {
  const status = await request("fetchStatus");
  if (status.takenDown || status.warned)
    throw Error("Check Chrome Web Store policy notices");
  const pending = status.submittedItemRevisionStatus;
  if (["PENDING_REVIEW", "STAGED"].includes(pending?.state))
    throw Error("A submission is already pending");
  if (status.publishedItemRevisionStatus?.distributionChannels?.some(
    channel => channel.crxVersion === version
  )) throw Error("Already published");

  const upload = await request("upload", zip);
  if (upload.crxVersion && upload.crxVersion !== version)
    throw Error("Unexpected uploaded version");
  let state = upload.uploadState;
  for (let i = 0; state === "IN_PROGRESS" && i < 48; i++) {
    await wait(10000);
    state = (await request("fetchStatus")).lastAsyncUploadState;
  }
  if (state !== "SUCCEEDED") throw Error("Upload incomplete: " + state);
  const result = await request("publish", JSON.stringify({
    publishType: "DEFAULT_PUBLISH", blockOnWarnings: true
  }));
  if (!["PENDING_REVIEW", "PUBLISHED"].includes(result.state))
    throw Error("Check Chrome Web Store submission: " + result.state);
  return result.state;
}

if (pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { CWS_TOKEN, CWS_PUBLISHER_ID, GITHUB_REF_NAME } = process.env;
  if (!CWS_TOKEN || !CWS_PUBLISHER_ID) throw Error("Missing Chrome credentials");
  const item = "publishers/" + encodeURIComponent(CWS_PUBLISHER_ID) +
    "/items/ljognebedhcbceamknfhkjdopieopgcl";
  async function request(action, body) {
    const upload = action === "upload";
    const url = "https://chromewebstore.googleapis.com/" +
      (upload ? "upload/" : "") + "v2/" + item + ":" + action;
    const response = await fetch(url, {
      method: body ? "POST" : "GET", body, redirect: "error",
      headers: {
        Authorization: "Bearer " + CWS_TOKEN,
        "Content-Type": upload ? "application/zip" : "application/json",
      },
    });
    if (!response.ok) throw Error(action + " HTTP " + response.status);
    return response.json();
  }
  console.log(await submit(request, await readFile("dist/horizon-chrome.zip"),
    GITHUB_REF_NAME.slice(1)));
}
