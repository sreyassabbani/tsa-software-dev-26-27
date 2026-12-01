/// <reference lib="webworker" />
import { searchSmudges } from "./search"

self.onmessage = (event: MessageEvent<Parameters<typeof searchSmudges>>) =>
    self.postMessage(searchSmudges(...event.data))
