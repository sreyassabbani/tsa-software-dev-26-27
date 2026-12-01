/// <reference lib="webworker" />
import { searchSmudges } from "./search"

self.onmessage = (event: MessageEvent<unknown>) => self.postMessage(searchSmudges(event.data))
