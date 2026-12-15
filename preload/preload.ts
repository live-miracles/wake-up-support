import { contextBridge, ipcRenderer } from "electron";

type WakeRequest = {
  name: string;
  macAddress: string;
  broadcastAddress: string;
  port: number;
};

type AjaPowerRequest = {
  name: string;
  ipmiIp: string;
  ipAddress?: string;
  username: string;
  password: string;
};

type AjaStatusRequest = AjaPowerRequest & {
  id: string;
};

type TvuPowerOffRequest = {
  name: string;
  ipAddress?: string;
  sshUser?: string;
};

type SystemStatusRequest = {
  id: string;
  ipAddress?: string;
  macAddress?: string;
};

contextBridge.exposeInMainWorld("api", {
  wakeSystems: (requests: WakeRequest[]) =>
    ipcRenderer.invoke("wake-systems", requests),
  powerOnAja: (requests: AjaPowerRequest[]) =>
    ipcRenderer.invoke("power-on-aja", requests),
  powerOffAja: (requests: AjaPowerRequest[]) =>
    ipcRenderer.invoke("power-off-aja", requests),
  powerOffTvu: (requests: TvuPowerOffRequest[]) =>
    ipcRenderer.invoke("power-off-tvu", requests),
  checkAjaStatuses: (requests: AjaStatusRequest[]) =>
    ipcRenderer.invoke("check-aja-statuses", requests),
  checkSystemStatuses: (systems: SystemStatusRequest[]) =>
    ipcRenderer.invoke("check-system-statuses", systems),
  scanLocalNetwork: () => ipcRenderer.invoke("scan-local-network"),
  openDocs: () => ipcRenderer.send("open-docs"),

  onUpdateAvailable: (cb: (version: string) => void) =>
    ipcRenderer.on("update-available", (_, version) => cb(version)),
  onUpdateProgress: (cb: (progress: number) => void) =>
    ipcRenderer.on("update-progress", (_, p) => cb(p)),
  onUpdateReady: (cb: () => void) => ipcRenderer.on("update-ready", cb),
  downloadUpdate: () => ipcRenderer.send("download-update"),
  installUpdate: () => ipcRenderer.send("install-update"),

  zoomIn: () => ipcRenderer.send("zoom-in"),
  zoomOut: () => ipcRenderer.send("zoom-out"),
  zoomReset: () => ipcRenderer.send("zoom-reset"),
  onZoomChanged: (cb: (z: number) => void) =>
    ipcRenderer.on("zoom-changed", (_, z) => cb(z)),
});
