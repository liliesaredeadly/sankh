import { calculate, type Range } from './panchang'

self.onmessage = ({data}: MessageEvent<Range>) => {
  self.postMessage(calculate(data))
}
