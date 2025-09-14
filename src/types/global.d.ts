// 全局类型声明文件
interface ApplicationCache extends EventTarget {
  readonly status: number;
  readonly UNCACHED: 0;
  readonly IDLE: 1;
  readonly CHECKING: 2;
  readonly DOWNLOADING: 3;
  readonly UPDATEREADY: 4;
  readonly OBSOLETE: 5;

  update(): void;
  swapCache(): void;
  abort(): void;

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ): void;
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions
  ): void;
}

interface Window {
  applicationCache?: ApplicationCache;
}

declare global {
  interface Window {
    applicationCache?: ApplicationCache;
  }
}
