type WolSystemEntry = {
  id: string;
  type: "wol";
  name: string;
  macAddress: string;
  ipAddress?: string;
  broadcastAddress: string;
  port: number;
};

type TvuSystemEntry = {
  id: string;
  type: "tvu";
  name: string;
  macAddress: string;
  ipAddress?: string;
  broadcastAddress: string;
  port: number;
  sshUser?: string;
};

type WolBasedSystemEntry = WolSystemEntry | TvuSystemEntry;

type AjaSystemEntry = {
  id: string;
  type: "aja-ipmi";
  name: string;
  ipmiIp: string;
  ipAddress?: string;
  username: string;
  password: string;
};

type SystemEntry = WolBasedSystemEntry | AjaSystemEntry;
type SystemDraft =
  | Omit<WolSystemEntry, "id">
  | Omit<TvuSystemEntry, "id">
  | Omit<AjaSystemEntry, "id">;

// Marks this file as a module so the `declare global` below is allowed.
// oxlint-disable-next-line unicorn/require-module-specifiers
export {};

type ActionResult = {
  name: string;
  macAddress?: string;
  ok: boolean;
  message: string;
};

type LogEntry = ActionResult & {
  time: string;
};

type SystemStatus = "online" | "offline" | "unknown" | "checking";
type AjaPowerStatus = "on" | "off" | "unknown" | "checking" | "unreachable";

type SystemStatusResult = {
  id: string;
  ipStatus: SystemStatus;
  macStatus: SystemStatus;
  actualMacForIp?: string;
  ipsForMac: string[];
};

type AjaStatusResult = {
  id: string;
  powerStatus: "on" | "off" | "unknown" | "unreachable";
  message?: string;
};

type AjaPowerStatusResult = Omit<AjaStatusResult, "powerStatus"> & {
  powerStatus: AjaPowerStatus;
};

type NetworkScanDevice = {
  ipAddress: string;
  macAddress: string;
  name?: string;
};

type NetworkScanResult = {
  subnet: string;
  localIp: string;
  devices: NetworkScanDevice[];
};

type AppView = "home" | "scan" | "logs";

type SettingsExport = {
  app: "wake-up-support";
  version: 1;
  exportedAt: string;
  systems: SystemEntry[];
};

type SystemField =
  | "name"
  | "macAddress"
  | "ipAddress"
  | "broadcastAddress"
  | "port"
  | "ipmiIp"
  | "username"
  | "password";

type SystemStatusRequest = {
  id: string;
  ipAddress?: string;
  macAddress?: string;
};

type ValidationResult = {
  message: string;
  fields: SystemField[];
};

type Api = {
  wakeSystems: (requests: WolBasedSystemEntry[]) => Promise<ActionResult[]>;
  powerOnAja: (requests: AjaSystemEntry[]) => Promise<ActionResult[]>;
  powerOffAja: (requests: AjaSystemEntry[]) => Promise<ActionResult[]>;
  powerOffTvu: (requests: TvuSystemEntry[]) => Promise<ActionResult[]>;
  checkAjaStatuses: (requests: AjaSystemEntry[]) => Promise<AjaStatusResult[]>;
  checkSystemStatuses: (
    systems: SystemStatusRequest[],
  ) => Promise<SystemStatusResult[]>;
  scanLocalNetwork: () => Promise<NetworkScanResult>;
  openDocs: () => void;
  onUpdateAvailable: (cb: (version: string) => void) => void;
  onUpdateProgress: (cb: (progress: number) => void) => void;
  onUpdateReady: (cb: () => void) => void;
  downloadUpdate: () => void;
  installUpdate: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  zoomReset: () => void;
  onZoomChanged: (cb: (z: number) => void) => void;
};

declare global {
  interface Window {
    api: Api;
  }
}

const SYSTEMS_STORAGE_KEY = "wake-up-support.systems";
const LOGS_STORAGE_KEY = "wake-up-support.logs";
const SCAN_REPORT_STORAGE_KEY = "wake-up-support.scan-report";
const DEFAULT_BROADCAST = "192.168.154.255";
const MAX_LOG_ENTRIES = 300;
const DELETE_ANIMATION_MS = 420;

const systemModal = document.getElementById(
  "system-modal",
) as HTMLDialogElement;
const ajaModal = document.getElementById("aja-modal") as HTMLDialogElement;
const powerOffConfirmModal = document.getElementById(
  "power-off-confirm-modal",
) as HTMLDialogElement;
const deleteConfirmModal = document.getElementById(
  "delete-confirm-modal",
) as HTMLDialogElement;
const systemModalTitle = document.getElementById("system-modal-title")!;
const systemModalHint = document.getElementById("system-modal-hint")!;
const ajaModalTitle = document.getElementById("aja-modal-title")!;
const homeViewBtn = document.getElementById(
  "home-view-btn",
) as HTMLButtonElement;
const showHomeBtn = document.getElementById(
  "show-home-btn",
) as HTMLButtonElement;
const showDocsBtn = document.getElementById(
  "show-docs-btn",
) as HTMLButtonElement;
const addSystemBtn = document.getElementById(
  "add-system-btn",
) as HTMLButtonElement;
const addTvuBtn = document.getElementById("add-tvu-btn") as HTMLButtonElement;
const addAjaBtn = document.getElementById("add-aja-btn") as HTMLButtonElement;
const showLogBtn = document.getElementById("show-log-btn") as HTMLButtonElement;
const scanNetworkBtn = document.getElementById(
  "scan-network-btn",
) as HTMLButtonElement;
const importSettingsBtn = document.getElementById(
  "import-settings-btn",
) as HTMLButtonElement;
const exportSettingsBtn = document.getElementById(
  "export-settings-btn",
) as HTMLButtonElement;
const importSettingsInput = document.getElementById(
  "import-settings-input",
) as HTMLInputElement;
const form = document.getElementById("system-form") as HTMLFormElement;
const editingIdInput = document.getElementById(
  "editing-id",
) as HTMLInputElement;
const nameInput = document.getElementById("name-input") as HTMLInputElement;
const macInput = document.getElementById("mac-input") as HTMLInputElement;
const ipInput = document.getElementById("ip-input") as HTMLInputElement;
const broadcastInput = document.getElementById(
  "broadcast-input",
) as HTMLInputElement;
const portInput = document.getElementById("port-input") as HTMLInputElement;
const sshUserField = document.getElementById("ssh-user-field")!;
const sshUserInput = document.getElementById(
  "ssh-user-input",
) as HTMLInputElement;
const ajaForm = document.getElementById("aja-form") as HTMLFormElement;
const editingAjaIdInput = document.getElementById(
  "editing-aja-id",
) as HTMLInputElement;
const ajaNameInput = document.getElementById(
  "aja-name-input",
) as HTMLInputElement;
const ipmiIpInput = document.getElementById(
  "ipmi-ip-input",
) as HTMLInputElement;
const ajaIpInput = document.getElementById("aja-ip-input") as HTMLInputElement;
const ipmiUserInput = document.getElementById(
  "ipmi-user-input",
) as HTMLInputElement;
const ipmiPassInput = document.getElementById(
  "ipmi-pass-input",
) as HTMLInputElement;
const toggleIpmiPassBtn = document.getElementById(
  "toggle-ipmi-pass-btn",
) as HTMLButtonElement;
const systemFormError = document.getElementById("system-form-error")!;
const ajaFormError = document.getElementById("aja-form-error")!;
const saveSystemBtn = document.getElementById(
  "save-system-btn",
) as HTMLButtonElement;
const saveAjaBtn = document.getElementById("save-aja-btn") as HTMLButtonElement;
const cancelEditBtn = document.getElementById(
  "cancel-edit-btn",
) as HTMLButtonElement;
const cancelAjaEditBtn = document.getElementById(
  "cancel-aja-edit-btn",
) as HTMLButtonElement;
const systemsTable = document.getElementById(
  "systems-table",
) as HTMLTableSectionElement;
const tvuTable = document.getElementById(
  "tvu-table",
) as HTMLTableSectionElement;
const ajaTable = document.getElementById(
  "aja-table",
) as HTMLTableSectionElement;
const homeView = document.getElementById("home-view")!;
const scanView = document.getElementById("scan-view")!;
const logsView = document.getElementById("logs-view")!;
const wolSection = document.getElementById("wol-section")!;
const tvuSection = document.getElementById("tvu-section")!;
const ajaSection = document.getElementById("aja-section")!;
const homeEmpty = document.getElementById("home-empty")!;
const ajaCount = document.getElementById("aja-count")!;
const tvuCount = document.getElementById("tvu-count")!;
const wolCount = document.getElementById("wol-count")!;
const logList = document.getElementById("log-list")!;
const scanSummary = document.getElementById("scan-summary")!;
const scanWarningReport = document.getElementById("scan-warning-report")!;
const scanTable = document.getElementById(
  "scan-table",
) as HTMLTableSectionElement;
const scanEmptyState = document.getElementById("scan-empty-state")!;
const refreshScanBtn = document.getElementById(
  "refresh-scan-btn",
) as HTMLButtonElement;
const alertBox = document.getElementById("alert")!;
const alertText = document.getElementById("alert-text")!;
const powerOffConfirmText = document.getElementById("power-off-confirm-text")!;
const deleteConfirmText = document.getElementById("delete-confirm-text")!;
const importConfirmModal = document.getElementById(
  "import-confirm-modal",
) as HTMLDialogElement;
const importConfirmText = document.getElementById("import-confirm-text")!;

let systems = loadSystems();
let logEntries: LogEntry[] = loadLogs();
let latestScanReport = loadScanReport();
const systemStatuses = new Map<string, SystemStatusResult>();
const ajaStatuses = new Map<string, AjaPowerStatusResult>();
const successTimers = new WeakMap<HTMLElement, number>();
let statusCheckInProgress = false;
let draggedSystemId: string | null = null;
let draggedSystemType: SystemEntry["type"] | null = null;
let systemModalType: WolBasedSystemEntry["type"] = "wol";
let activeView: AppView = "home";

function loadSystems(): SystemEntry[] {
  const saved = localStorage.getItem(SYSTEMS_STORAGE_KEY);
  if (!saved) return [];

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed)
      ? parsed
          .map(normalizeStoredSystem)
          .filter((system): system is SystemEntry => Boolean(system))
      : [];
  } catch {
    return [];
  }
}

function isWolSystem(system: SystemEntry): system is WolSystemEntry {
  return system.type === "wol";
}

function isTvuSystem(system: SystemEntry): system is TvuSystemEntry {
  return system.type === "tvu";
}

function isWolBasedSystem(system: SystemEntry): system is WolBasedSystemEntry {
  return system.type === "wol" || system.type === "tvu";
}

function isAjaSystem(system: SystemEntry): system is AjaSystemEntry {
  return system.type === "aja-ipmi";
}

function normalizeStoredSystem(value: unknown): SystemEntry | null {
  if (!value || typeof value !== "object") return null;
  const system = value as {
    id?: unknown;
    name?: unknown;
    type?: string;
    deviceType?: string;
    macAddress?: unknown;
    ipAddress?: unknown;
    broadcastAddress?: unknown;
    port?: unknown;
    ipmiIp?: unknown;
    secondaryIpmiIp?: unknown;
    username?: unknown;
    password?: unknown;
    ipmiUsername?: unknown;
    ipmiPassword?: unknown;
  };

  if (system.type === "aja-ipmi" || system.deviceType === "aja_bridge_live") {
    return {
      id: typeof system.id === "string" ? system.id : crypto.randomUUID(),
      type: "aja-ipmi",
      name: typeof system.name === "string" ? system.name : "",
      ipmiIp: typeof system.ipmiIp === "string" ? system.ipmiIp : "",
      ipAddress:
        typeof system.ipAddress === "string"
          ? system.ipAddress
          : typeof system.secondaryIpmiIp === "string"
            ? system.secondaryIpmiIp
            : undefined,
      username:
        typeof system.username === "string"
          ? system.username
          : typeof system.ipmiUsername === "string"
            ? system.ipmiUsername
            : "",
      password:
        typeof system.password === "string"
          ? system.password
          : typeof system.ipmiPassword === "string"
            ? system.ipmiPassword
            : "",
    };
  }

  return {
    id: typeof system.id === "string" ? system.id : crypto.randomUUID(),
    type: system.type === "tvu" ? "tvu" : "wol",
    name: typeof system.name === "string" ? system.name : "",
    macAddress: typeof system.macAddress === "string" ? system.macAddress : "",
    ipAddress: typeof system.ipAddress === "string" ? system.ipAddress : "",
    broadcastAddress:
      typeof system.broadcastAddress === "string"
        ? system.broadcastAddress
        : DEFAULT_BROADCAST,
    port: Number(system.port) || 9,
    ...(system.type === "tvu" &&
    typeof (system as { sshUser?: unknown }).sshUser === "string"
      ? { sshUser: (system as { sshUser: string }).sshUser }
      : {}),
  };
}

function saveSystems() {
  localStorage.setItem(SYSTEMS_STORAGE_KEY, JSON.stringify(systems));
}

function loadLogs(): LogEntry[] {
  const saved = localStorage.getItem(LOGS_STORAGE_KEY);
  if (!saved) return [];

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_LOG_ENTRIES) : [];
  } catch {
    return [];
  }
}

function saveLogs() {
  localStorage.setItem(
    LOGS_STORAGE_KEY,
    JSON.stringify(logEntries.slice(0, MAX_LOG_ENTRIES)),
  );
}

function loadScanReport(): NetworkScanResult | null {
  const saved = localStorage.getItem(SCAN_REPORT_STORAGE_KEY);
  if (!saved) return null;

  try {
    const parsed = JSON.parse(saved) as Partial<NetworkScanResult>;
    if (
      typeof parsed.localIp !== "string" ||
      typeof parsed.subnet !== "string" ||
      !Array.isArray(parsed.devices)
    ) {
      return null;
    }

    return {
      localIp: parsed.localIp,
      subnet: parsed.subnet,
      devices: parsed.devices
        .filter(
          (device): device is NetworkScanDevice =>
            device &&
            typeof device.ipAddress === "string" &&
            typeof device.macAddress === "string",
        )
        .map((device) => ({
          ipAddress: device.ipAddress,
          macAddress: device.macAddress,
          name: typeof device.name === "string" ? device.name : undefined,
        })),
    };
  } catch {
    return null;
  }
}

function saveScanReport() {
  if (!latestScanReport) {
    localStorage.removeItem(SCAN_REPORT_STORAGE_KEY);
    return;
  }

  localStorage.setItem(
    SCAN_REPORT_STORAGE_KEY,
    JSON.stringify(latestScanReport),
  );
}

function normalizeMac(macAddress: string) {
  return macAddress.replace(/[:.-]/g, "").trim().toUpperCase();
}

function formatMac(macAddress: string) {
  const normalized = normalizeMac(macAddress);
  return normalized.match(/.{1,2}/g)?.join("-") ?? macAddress;
}

function isIpv4Address(value: string) {
  const parts = value.split(".");
  return (
    parts.length === 4 &&
    parts.every((part) => {
      if (!/^\d{1,3}$/.test(part)) return false;
      const octet = Number(part);
      return octet >= 0 && octet <= 255;
    })
  );
}

function validateSystem(system: SystemDraft): ValidationResult | null {
  if (!system.name.trim()) {
    return { message: "Enter a system name.", fields: ["name"] };
  }

  if (system.type === "aja-ipmi") {
    if (!isIpv4Address(system.ipmiIp)) {
      return {
        message: "Enter a valid AJA LAN 1 IPMI IPv4 address.",
        fields: ["ipmiIp"],
      };
    }
    if (system.ipAddress && !isIpv4Address(system.ipAddress)) {
      return {
        message: "Enter a valid AJA IPv4 address.",
        fields: ["ipAddress"],
      };
    }
    if (!system.username.trim()) {
      return { message: "Enter the IPMI username.", fields: ["username"] };
    }
    if (!system.password) {
      return { message: "Enter the IPMI password.", fields: ["password"] };
    }
    return null;
  }

  if (!/^[0-9A-F]{12}$/.test(normalizeMac(system.macAddress))) {
    return {
      message: "Enter a valid 12-digit MAC address.",
      fields: ["macAddress"],
    };
  }
  if (system.ipAddress && !isIpv4Address(system.ipAddress)) {
    return { message: "Enter a valid IPv4 address.", fields: ["ipAddress"] };
  }
  if (!isIpv4Address(system.broadcastAddress)) {
    return {
      message: "Enter a valid IPv4 broadcast address.",
      fields: ["broadcastAddress"],
    };
  }
  if (
    !Number.isInteger(system.port) ||
    system.port < 1 ||
    system.port > 65535
  ) {
    return {
      message: "Enter a valid UDP port between 1 and 65535.",
      fields: ["port"],
    };
  }
  return null;
}

function validateImportedSystem(value: unknown, index: number): SystemEntry {
  if (!value || typeof value !== "object") {
    throw new Error(`System ${index + 1} is not valid.`);
  }

  const normalized = normalizeStoredSystem(value);
  if (!normalized) {
    throw new Error(`System ${index + 1} is not valid.`);
  }

  const importedSystem =
    normalized.type === "aja-ipmi"
      ? {
          ...normalized,
          name: normalized.name.trim(),
          ipmiIp: normalized.ipmiIp.trim(),
          ipAddress: normalized.ipAddress?.trim() || undefined,
          username: normalized.username.trim(),
        }
      : {
          ...normalized,
          name: normalized.name.trim(),
          macAddress: formatMac(normalized.macAddress),
          ipAddress: normalized.ipAddress?.trim() || undefined,
          broadcastAddress: normalized.broadcastAddress.trim(),
          port: normalized.port,
        };

  const validationError = validateSystem(importedSystem);

  if (validationError) {
    throw new Error(`System ${index + 1}: ${validationError.message}`);
  }

  return importedSystem;
}

function getImportedSystems(value: unknown): SystemEntry[] {
  const systemsValue =
    value && typeof value === "object" && "systems" in value
      ? (value as Partial<SettingsExport>).systems
      : value;

  if (!Array.isArray(systemsValue)) {
    throw new Error("Choose a Wake Up Support settings JSON file.");
  }

  return systemsValue.map(validateImportedSystem);
}

function getFormSystem(): SystemDraft {
  const base = {
    name: nameInput.value.trim(),
    macAddress: formatMac(macInput.value),
    ipAddress: ipInput.value.trim() || undefined,
    broadcastAddress: broadcastInput.value.trim(),
    port: Number(portInput.value),
  };

  if (systemModalType === "tvu") {
    return {
      ...base,
      type: "tvu",
      sshUser: sshUserInput.value.trim() || "root",
    };
  }

  return {
    ...base,
    type: "wol",
  };
}

function getAjaFormSystem(): Omit<AjaSystemEntry, "id"> {
  return {
    type: "aja-ipmi",
    name: ajaNameInput.value.trim(),
    ipmiIp: ipmiIpInput.value.trim(),
    ipAddress: ajaIpInput.value.trim() || undefined,
    username: ipmiUserInput.value.trim(),
    password: ipmiPassInput.value.trim(),
  };
}

function getSystemFieldInput(field: SystemField) {
  return {
    name: nameInput,
    macAddress: macInput,
    ipAddress: ipInput,
    broadcastAddress: broadcastInput,
    port: portInput,
    ipmiIp: ipmiIpInput,
    username: ipmiUserInput,
    password: ipmiPassInput,
  }[field];
}

function getAjaFieldInput(field: SystemField) {
  return {
    name: ajaNameInput,
    macAddress: ajaNameInput,
    ipAddress: ajaIpInput,
    broadcastAddress: ipmiIpInput,
    port: ipmiIpInput,
    ipmiIp: ipmiIpInput,
    username: ipmiUserInput,
    password: ipmiPassInput,
  }[field];
}

function clearSystemFormValidation() {
  systemFormError.classList.add("hidden");
  systemFormError.textContent = "";

  ([nameInput, macInput, ipInput, broadcastInput, portInput] as const).forEach(
    (input) => {
      input.classList.remove("input-error");
      input.removeAttribute("aria-invalid");
    },
  );
}

function clearAjaFormValidation() {
  ajaFormError.classList.add("hidden");
  ajaFormError.textContent = "";

  (
    [
      ajaNameInput,
      ipmiIpInput,
      ajaIpInput,
      ipmiUserInput,
      ipmiPassInput,
    ] as const
  ).forEach((input) => {
    input.classList.remove("input-error");
    input.removeAttribute("aria-invalid");
  });
}

function showSystemFormValidationError(validationError: ValidationResult) {
  clearSystemFormValidation();
  systemFormError.textContent = validationError.message;
  systemFormError.classList.remove("hidden");

  validationError.fields.forEach((field) => {
    const input = getSystemFieldInput(field);
    input.classList.add("input-error");
    input.setAttribute("aria-invalid", "true");
  });

  getSystemFieldInput(validationError.fields[0]).focus();
}

function showAjaFormValidationError(validationError: ValidationResult) {
  clearAjaFormValidation();
  ajaFormError.textContent = validationError.message;
  ajaFormError.classList.remove("hidden");

  validationError.fields.forEach((field) => {
    const input = getAjaFieldInput(field);
    input.classList.add("input-error");
    input.setAttribute("aria-invalid", "true");
  });

  getAjaFieldInput(validationError.fields[0]).focus();
}

function applySystemModalLabels(
  type: WolBasedSystemEntry["type"],
  isEditing = false,
) {
  systemModalType = type;
  const isTvu = type === "tvu";
  sshUserField.classList.toggle("hidden", !isTvu);
  nameInput.placeholder = isTvu ? "TVU Receiver 1" : "Studio 5 Main";
  systemModalHint.textContent = isTvu
    ? "Wake-on-LAN requires I219 LAN Power On and PCIE Devices Power On to be enabled in BIOS/UEFI. Off uses SSH key-based login."
    : "Wake-on-LAN also needs to be enabled in BIOS/UEFI and network adapter settings for each target system.";
  systemModalTitle.textContent = isEditing
    ? isTvu
      ? "Edit TVU Receiver"
      : "Edit System"
    : isTvu
      ? "Add TVU Receiver"
      : "Add System";
  saveSystemBtn.textContent = isEditing
    ? "Save Changes"
    : isTvu
      ? "Add TVU"
      : "Add System";
}

function resetForm(type: WolBasedSystemEntry["type"] = "wol") {
  editingIdInput.value = "";
  nameInput.value = "";
  macInput.value = "";
  ipInput.value = "";
  broadcastInput.value = DEFAULT_BROADCAST;
  portInput.value = "9";
  sshUserInput.value = "root";
  applySystemModalLabels(type, false);
  saveSystemBtn.disabled = false;
  cancelEditBtn.disabled = false;
  clearSystemFormValidation();
}

function resetAjaForm() {
  editingAjaIdInput.value = "";
  ajaNameInput.value = "";
  ipmiIpInput.value = "";
  ajaIpInput.value = "";
  ipmiUserInput.value = "ADMIN";
  ipmiPassInput.value = "";
  ipmiPassInput.type = "password";
  toggleIpmiPassBtn.title = "Show password";
  toggleIpmiPassBtn.setAttribute("aria-label", "Show password");
  ajaModalTitle.textContent = "Add AJA Bridge Live";
  saveAjaBtn.textContent = "Add AJA";
  saveAjaBtn.disabled = false;
  cancelAjaEditBtn.disabled = false;
  clearAjaFormValidation();
}

function openSystemModal() {
  systemModal.showModal();
  requestAnimationFrame(() => nameInput.focus());
}

function closeSystemModal() {
  systemModal.close();
  resetForm();
}

function openAjaModal() {
  ajaModal.showModal();
  requestAnimationFrame(() => ajaNameInput.focus());
}

function closeAjaModal() {
  ajaModal.close();
  resetAjaForm();
}

function showAlert(
  message: string,
  type: "success" | "error" | "info" = "info",
  durationMs = 3500,
) {
  alertBox.className =
    "alert fixed top-6 left-1/2 z-50 max-w-[min(92vw,720px)] -translate-x-1/2";
  alertBox.classList.add(
    type === "success"
      ? "alert-success"
      : type === "error"
        ? "alert-error"
        : "alert-info",
  );
  alertText.textContent = message;

  window.setTimeout(() => {
    alertBox.classList.add("hidden");
  }, durationMs);
}

type PowerAction = "on" | "off";
type PowerState = "up" | "down" | "unknown" | "checking";

// Booting takes longer than shutting down, so "on" gets a longer window.
const POWER_TRANSITION_MAX_MS: Record<PowerAction, number> = {
  on: 60_000,
  off: 30_000,
};
const POWER_TRANSITION_POLL_MS = 4_000;
const RIPPLE_PERIOD_MS = 2400;

// Commands that were accepted and whose result we are still waiting to see in
// the status dots. The tables are re-rendered on every refresh, so this lives
// in memory rather than in the DOM.
const powerTransitions = new Map<
  string,
  { action: PowerAction; timeoutId: number }
>();
let powerTransitionPollId: number | undefined;

// "checking" means we have no result yet (first load, or a newly added system),
// as opposed to "unknown" where a check finished without a usable answer.
function getPowerState(system: SystemEntry): PowerState {
  if (system.ipAddress) {
    return fromStatus(systemStatuses.get(system.id)?.ipStatus, "online", [
      "offline",
    ]);
  }

  // No IP to ping: fall back to what the device itself reports.
  if (isAjaSystem(system)) {
    return fromStatus(ajaStatuses.get(system.id)?.powerStatus, "on", [
      "off",
      "unreachable",
    ]);
  }

  return fromStatus(systemStatuses.get(system.id)?.macStatus, "online", [
    "offline",
  ]);
}

function fromStatus(
  status: string | undefined,
  upValue: string,
  downValues: string[],
): PowerState {
  if (status === undefined || status === "checking") return "checking";
  if (status === upValue) return "up";
  return downValues.includes(status) ? "down" : "unknown";
}

function endPowerTransition(id: string) {
  const transition = powerTransitions.get(id);
  if (!transition) return;

  window.clearTimeout(transition.timeoutId);
  powerTransitions.delete(id);

  if (powerTransitions.size === 0 && powerTransitionPollId !== undefined) {
    window.clearInterval(powerTransitionPollId);
    powerTransitionPollId = undefined;
  }
}

// Start the ripple for a command that succeeded. It stops once the status dot
// reaches the expected state, or after POWER_TRANSITION_MAX_MS (60s for on, 30s for off).
function startPowerTransition(system: SystemEntry, action: PowerAction) {
  endPowerTransition(system.id);

  const state = getPowerState(system);
  if (state === (action === "on" ? "up" : "down")) return;

  const timeoutId = window.setTimeout(() => {
    endPowerTransition(system.id);
    render();
  }, POWER_TRANSITION_MAX_MS[action]);
  powerTransitions.set(system.id, { action, timeoutId });

  // Poll faster than the regular 10s refresh so the ripple stops promptly.
  powerTransitionPollId ??= window.setInterval(
    () => void refreshStatuses(),
    POWER_TRANSITION_POLL_MS,
  );
  render();
}

// Only commands that came back ok get a ripple; errors are reported as alerts.
function startPowerTransitions(
  entries: SystemEntry[],
  results: ActionResult[],
  action: PowerAction,
) {
  results.forEach((result, index) => {
    const entry = entries[index];
    if (result.ok && entry) startPowerTransition(entry, action);
  });
}

function settlePowerTransitions() {
  for (const [id, { action }] of powerTransitions) {
    const system = systems.find((entry) => entry.id === id);

    if (
      !system ||
      getPowerState(system) === (action === "on" ? "up" : "down")
    ) {
      endPowerTransition(id);
    }
  }
}

function applyPowerTransition(tr: HTMLTableRowElement, id: string) {
  const transition = powerTransitions.get(id);
  if (!transition) return;

  tr.dataset.transition = transition.action;
  // Rows are rebuilt on every refresh, which would restart the CSS animation.
  // Deriving the phase from the clock keeps the ripple continuous.
  tr.style.setProperty("--ripple-phase", `-${Date.now() % RIPPLE_PERIOD_MS}ms`);
}

function render() {
  settlePowerTransitions();
  systemsTable.innerHTML = "";
  tvuTable.innerHTML = "";
  ajaTable.innerHTML = "";

  const ajaSystems = systems.filter(isAjaSystem);
  const tvuSystems = systems.filter(isTvuSystem);
  const wolSystems = systems.filter(isWolSystem);

  ajaSection.classList.toggle("hidden", ajaSystems.length === 0);
  tvuSection.classList.toggle("hidden", tvuSystems.length === 0);
  wolSection.classList.toggle("hidden", wolSystems.length === 0);
  homeEmpty.classList.toggle("hidden", systems.length > 0);
  ajaCount.textContent = String(ajaSystems.length);
  tvuCount.textContent = String(tvuSystems.length);
  wolCount.textContent = String(wolSystems.length);

  for (const [index, system] of ajaSystems.entries()) {
    const status = ajaStatuses.get(system.id);
    const powerStatus = status?.powerStatus ?? "unknown";
    const statusText = getAjaPowerStatusText(powerStatus, status?.message);
    const ipStatus = systemStatuses.get(system.id)?.ipStatus ?? "unknown";
    const powerState = getPowerState(system);
    const isUp = powerState === "up";
    const tr = document.createElement("tr");
    tr.className = "transition-all duration-500 ease-out";
    tr.dataset.id = system.id;
    applyPowerTransition(tr, system.id);
    tr.innerHTML = `
            <td class="drag-zone text-ink-faint tabular-nums" title="Drag to reorder">${index + 1}</td>
            <td>
                <div class="flex items-center gap-2">
                    <span class="wake-success invisible flex h-6 w-4 items-center justify-center text-success" aria-hidden="true">
                        <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24">
                            <path d="m20 6-11 11-5-5" />
                        </svg>
                    </span>
                    ${
                      powerState === "checking"
                        ? `<span class="btn btn-xs invisible" aria-hidden="true">On</span>`
                        : isUp
                          ? `<button class="btn btn-power-off btn-xs power-off-aja" data-id="${system.id}" data-power="off">Off</button>`
                          : `<button class="btn btn-primary btn-xs power-on-aja" data-id="${system.id}" data-power="on">On</button>`
                    }
                </div>
            </td>
            <td class="font-medium whitespace-nowrap text-ink">${escapeHtml(system.name)}</td>
            <td>
                <div class="flex items-center gap-2.5 font-mono text-[0.8125rem] whitespace-nowrap">
                    <span class="${getAjaPowerStatusDotClass(powerStatus)}" title="${escapeHtml(statusText)}" aria-label="${escapeHtml(statusText)}"></span>
                    <span>${escapeHtml(system.ipmiIp)}</span>
                </div>
            </td>
            <td>
                <div class="flex items-center gap-2.5 font-mono text-[0.8125rem] whitespace-nowrap">
                    <span class="${getIpStatusDotClass(ipStatus, system)}" title="${getIpStatusText(ipStatus, system)}" aria-label="${getIpStatusText(ipStatus, system)}"></span>
                    <span>${escapeHtml(system.ipAddress || "-")}</span>
                </div>
            </td>
            <td class="drag-zone text-ink-muted" title="Drag to reorder">${escapeHtml(system.username)}</td>
            <td class="drag-zone font-mono text-ink-subtle" title="Drag to reorder">${escapeHtml(getMaskedPasswordHint(system.password))}</td>
            <td>
                <div class="flex justify-end gap-2">
                    <button class="btn btn-square btn-outline btn-xs edit-aja" data-id="${system.id}" title="Edit" aria-label="Edit">
                        <svg aria-hidden="true" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24">
                            <path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L8 19l-4 1 1-4Z" />
                        </svg>
                    </button>
                    <button class="btn btn-square btn-danger btn-xs delete-one" data-id="${system.id}" title="Delete" aria-label="Delete">
                        <svg aria-hidden="true" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24">
                            <path d="M3 6h18" />
                            <path d="M8 6V4h8v2" />
                            <path d="M19 6l-1 14H6L5 6" />
                            <path d="M10 11v6" />
                            <path d="M14 11v6" />
                        </svg>
                    </button>
                </div>
            </td>
        `;
    ajaTable.appendChild(tr);
  }

  for (const [index, system] of tvuSystems.entries()) {
    tvuTable.appendChild(renderWolRow(system, index));
  }

  for (const [index, system] of wolSystems.entries()) {
    systemsTable.appendChild(renderWolRow(system, index));
  }
}

function renderWolRow(
  system: WolBasedSystemEntry,
  index: number,
): HTMLTableRowElement {
  const status = systemStatuses.get(system.id);
  const macStatus = status?.macStatus ?? "unknown";
  const ipStatus = status?.ipStatus ?? "unknown";
  const warningText = getMappingWarnings(system, status).join(". ");
  const escapedWarningText = escapeHtml(warningText);
  const ipTextClass = warningText ? "text-warning" : "";
  const powerState = getPowerState(system);
  const isUp = powerState === "up";
  const tr = document.createElement("tr");
  tr.className = "transition-all duration-500 ease-out";
  tr.dataset.id = system.id;
  applyPowerTransition(tr, system.id);
  tr.innerHTML = `
            <td class="drag-zone text-ink-faint tabular-nums" title="Drag to reorder">${index + 1}</td>
            <td>
                <div class="flex items-center gap-2">
                    <span class="wake-success invisible flex h-6 w-4 items-center justify-center text-success" aria-hidden="true">
                        <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" viewBox="0 0 24 24">
                            <path d="m20 6-11 11-5-5" />
                        </svg>
                    </span>
                    ${
                      powerState === "checking"
                        ? `<span class="btn btn-xs invisible" aria-hidden="true">On</span>`
                        : `<button class="btn ${isUp ? "btn-outline" : "btn-primary"} btn-xs wake-one" data-id="${system.id}" data-power="on">On</button>`
                    }
                    ${
                      isTvuSystem(system) && isUp
                        ? `<button class="btn btn-power-off btn-xs power-off-tvu" data-id="${system.id}" data-power="off">Off</button>`
                        : ""
                    }
                </div>
            </td>
            <td class="font-medium whitespace-nowrap text-ink">${escapeHtml(system.name)}</td>
            <td>
                <div class="flex items-center gap-2.5 font-mono text-[0.8125rem] whitespace-nowrap">
                    <span class="${getMacStatusDotClass(macStatus)}" title="${getMacStatusText(macStatus)}" aria-label="${getMacStatusText(macStatus)}"></span>
                    <span>${escapeHtml(system.macAddress)}</span>
                </div>
            </td>
            <td>
                <div class="flex items-center gap-2.5 font-mono text-[0.8125rem] whitespace-nowrap" title="${escapedWarningText}">
                    <span class="${getIpStatusDotClass(ipStatus, system)}" title="${getIpStatusText(ipStatus, system)}" aria-label="${getIpStatusText(ipStatus, system)}"></span>
                    <span class="${ipTextClass}">${escapeHtml(system.ipAddress || "-")}</span>
                    ${
                      warningText
                        ? `<svg aria-hidden="true" class="h-4 w-4 shrink-0 text-warning" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24">
                            <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                            <path d="M12 9v4" />
                            <path d="M12 17h.01" />
                        </svg>
                        <span class="sr-only">${escapedWarningText}</span>`
                        : ""
                    }
                </div>
            </td>
            <td class="drag-zone font-mono text-[0.8125rem] text-ink-subtle" title="Drag to reorder">${escapeHtml(`${system.broadcastAddress}:${system.port}`)}</td>
            <td>
                <div class="flex justify-end gap-2">
                    <button class="btn btn-square btn-outline btn-xs edit-one" data-id="${system.id}" title="Edit" aria-label="Edit">
                        <svg aria-hidden="true" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24">
                            <path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L8 19l-4 1 1-4Z" />
                        </svg>
                    </button>
                    <button class="btn btn-square btn-danger btn-xs delete-one" data-id="${system.id}" title="Delete" aria-label="Delete">
                        <svg aria-hidden="true" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24">
                            <path d="M3 6h18" />
                            <path d="M8 6V4h8v2" />
                            <path d="M19 6l-1 14H6L5 6" />
                            <path d="M10 11v6" />
                            <path d="M14 11v6" />
                        </svg>
                    </button>
                </div>
            </td>
        `;
  return tr;
}

function getStatusDotBaseClass(status: SystemStatus) {
  const stateClass =
    status === "online"
      ? "status-dot-online"
      : status === "offline"
        ? "status-dot-offline"
        : "";

  return `status-dot ${stateClass}`;
}

function getAjaPowerStatusDotClass(status: AjaPowerStatus) {
  const stateClass =
    status === "on"
      ? "status-dot-online"
      : status === "off" || status === "unreachable"
        ? "status-dot-offline"
        : "";

  return `status-dot ${stateClass}`;
}

function getAjaPowerStatusText(status: AjaPowerStatus, message?: string) {
  if (status === "checking") return "Checking AJA power status";
  if (status === "on") return "Powered on";
  if (status === "off") return "Powered off";
  if (status === "unreachable") {
    return message ? `Unable to reach AJA: ${message}` : "Unable to reach AJA";
  }
  return message ? `Status unknown: ${message}` : "Power status unknown";
}

function getMaskedPasswordHint(password: string) {
  const trimmedPassword = password.trim();

  if (!trimmedPassword) {
    return "(empty)";
  }

  if (trimmedPassword.length <= 4) {
    return "...";
  }

  return `${trimmedPassword.slice(0, 2)}...${trimmedPassword.slice(-2)}`;
}

function getMacStatusDotClass(status: SystemStatus) {
  return `status-dot ${status === "online" ? "status-dot-online" : ""}`;
}

function getIpStatusDotClass(
  status: SystemStatus,
  system: Pick<SystemEntry, "ipAddress">,
) {
  if (!system.ipAddress) {
    return "status-dot invisible";
  }

  return getStatusDotBaseClass(status);
}

function getMacStatusText(status: SystemStatus) {
  if (status === "checking") return "Checking whether MAC is visible";
  if (status === "online") return "MAC is visible on the local network";
  if (status === "offline") return "MAC is not visible right now";
  return "MAC visibility unknown";
}

function getIpStatusText(
  status: SystemStatus,
  system: Pick<SystemEntry, "ipAddress">,
) {
  if (!system.ipAddress) return "No IP address set";
  if (status === "checking") return "Checking status";
  if (status === "online") return "Online";
  if (status === "offline") return "Offline";
  return "Status unknown";
}

function getMappingWarnings(
  system: SystemEntry,
  status: SystemStatusResult | undefined,
) {
  if (!status || !isWolBasedSystem(system)) return [];

  const warnings: string[] = [];
  const normalizedMac = normalizeMac(system.macAddress);
  const actualMac = status.actualMacForIp
    ? normalizeMac(status.actualMacForIp)
    : "";
  const otherIps = status.ipsForMac.filter((ip) => ip !== system.ipAddress);

  if (system.ipAddress && actualMac && actualMac !== normalizedMac) {
    warnings.push(
      `IP ${system.ipAddress} is assigned to MAC ${status.actualMacForIp}`,
    );
  }

  if (otherIps.length > 0) {
    warnings.push(
      `MAC ${system.macAddress} also appears at IP ${otherIps.join(", ")}`,
    );
  }

  return warnings;
}

function isScanDeviceAdded(device: NetworkScanDevice) {
  const normalizedDeviceMac = normalizeMac(device.macAddress);

  return systems
    .filter(isWolBasedSystem)
    .some(
      (system) =>
        normalizeMac(system.macAddress) === normalizedDeviceMac &&
        system.ipAddress === device.ipAddress,
    );
}

function getBroadcastAddress(ipAddress: string) {
  const parts = ipAddress.split(".");
  return parts.length === 4
    ? `${parts.slice(0, 3).join(".")}.255`
    : DEFAULT_BROADCAST;
}

const navButtons: [AppView, HTMLButtonElement][] = [
  ["home", showHomeBtn],
  ["scan", scanNetworkBtn],
  ["logs", showLogBtn],
];

function showView(view: AppView) {
  activeView = view;
  homeView.classList.toggle("hidden", view !== "home");
  scanView.classList.toggle("hidden", view !== "scan");
  logsView.classList.toggle("hidden", view !== "logs");

  for (const [navView, button] of navButtons) {
    if (navView === view) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  }

  if (view === "scan") renderLatestScanReport();
}

function renderLatestScanReport() {
  if (!latestScanReport) {
    scanSummary.textContent = "No scan report yet.";
    scanWarningReport.classList.add("hidden");
    scanWarningReport.innerHTML = "";
    scanTable.innerHTML = "";
    scanEmptyState.textContent =
      "No scan report yet. Refresh to scan the local subnet.";
    scanEmptyState.classList.remove("hidden");
    return;
  }

  renderScanResults(latestScanReport);
  renderScanWarnings(getCurrentMappingWarnings());
}

function renderScanResults(result: NetworkScanResult) {
  scanSummary.textContent = `Local IP ${result.localIp}, scanned ${result.subnet}. Found ${result.devices.length} device(s).`;
  scanTable.innerHTML = "";

  for (const [index, device] of result.devices.entries()) {
    const tr = document.createElement("tr");
    const added = isScanDeviceAdded(device);

    tr.innerHTML = `
            <td class="text-ink-faint tabular-nums">${index + 1}</td>
            <td class="font-mono text-[0.8125rem]">${escapeHtml(device.ipAddress)}</td>
            <td class="font-mono text-[0.8125rem] text-ink-muted">${escapeHtml(device.macAddress)}</td>
            <td class="text-ink-muted">${escapeHtml(device.name || "-")}</td>
            <td>
                ${
                  added
                    ? ""
                    : `<button class="btn btn-outline btn-xs add-scanned-device" data-ip="${escapeHtml(device.ipAddress)}" data-mac="${escapeHtml(device.macAddress)}" data-name="${escapeHtml(device.name || "")}" title="Add system">Add</button>`
                }
            </td>
        `;
    scanTable.appendChild(tr);
  }

  scanEmptyState.textContent = "No devices found on this subnet.";
  scanEmptyState.classList.toggle("hidden", result.devices.length > 0);
}

function getCurrentMappingWarnings() {
  return getMappingWarningDetails([...systemStatuses.values()]);
}

function renderScanWarnings(warnings: string[]) {
  scanWarningReport.innerHTML = "";
  scanWarningReport.classList.toggle("hidden", warnings.length === 0);

  if (warnings.length === 0) return;

  const title = document.createElement("div");
  title.className = "mb-2 font-semibold text-warning";
  title.textContent = `Mapping warning${warnings.length === 1 ? "" : "s"}`;
  scanWarningReport.appendChild(title);

  const list = document.createElement("ul");
  list.className = "list-disc space-y-1 pl-5 text-ink-muted";

  for (const warning of warnings) {
    const item = document.createElement("li");
    item.textContent = warning;
    list.appendChild(item);
  }

  scanWarningReport.appendChild(list);
}

function renderScanLoading() {
  scanSummary.innerHTML =
    '<span class="spinner" role="status" aria-label="Scanning"></span>';
  scanWarningReport.classList.add("hidden");
  scanWarningReport.innerHTML = "";
  scanTable.innerHTML = "";
  scanEmptyState.classList.add("hidden");
}

function escapeHtml(value: string) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

function renderLog() {
  logList.innerHTML = "";

  if (logEntries.length === 0) {
    const emptyLog = document.createElement("div");
    emptyLog.className = "panel py-10 text-center text-ink-subtle";
    emptyLog.textContent = "No wake logs yet.";
    logList.appendChild(emptyLog);
    return;
  }

  for (const entry of logEntries) {
    const item = document.createElement("div");
    item.className =
      "flex items-baseline gap-3 rounded-lg border border-line bg-surface-1 px-3 py-2.5";

    const dot = document.createElement("span");
    dot.className = `status-dot self-center ${entry.ok ? "status-dot-online" : "status-dot-offline"}`;
    dot.setAttribute("role", "img");
    dot.setAttribute("aria-label", entry.ok ? "Succeeded" : "Failed");

    const time = document.createElement("span");
    time.className =
      "w-20 shrink-0 font-mono text-xs text-ink-faint tabular-nums";
    time.textContent = entry.time;

    const message = document.createElement("span");
    message.className = "min-w-0 text-ink-muted";
    message.textContent = entry.message;

    item.append(dot, time, message);
    logList.appendChild(item);
  }
}

function addLog(result: ActionResult) {
  logEntries = [
    {
      ...result,
      time: new Date().toLocaleTimeString(),
    },
    ...logEntries,
  ].slice(0, MAX_LOG_ENTRIES);

  saveLogs();
  renderLog();
}

function showInlineSuccess(successIcon: HTMLElement, durationMs = 1000) {
  const existingTimer = successTimers.get(successIcon);
  if (existingTimer) clearTimeout(existingTimer);

  successIcon.classList.remove("invisible");
  successTimers.set(
    successIcon,
    window.setTimeout(() => {
      successIcon.classList.add("invisible");
      successTimers.delete(successIcon);
    }, durationMs),
  );
}

function showWakeSuccess(button: HTMLButtonElement) {
  const successIcon = button.parentElement?.querySelector(
    ".wake-success",
  ) as HTMLElement | null;

  if (successIcon) showInlineSuccess(successIcon);
}

function reorderSystemWithinType(
  draggedId: string,
  targetId: string,
  type: SystemEntry["type"],
  position: "before" | "after",
) {
  if (draggedId === targetId) return;

  const sameTypeSystems = systems.filter((entry) => entry.type === type);
  const draggedIndex = sameTypeSystems.findIndex(
    (entry) => entry.id === draggedId,
  );
  const targetIndex = sameTypeSystems.findIndex(
    (entry) => entry.id === targetId,
  );

  if (draggedIndex < 0 || targetIndex < 0) return;

  const [draggedSystem] = sameTypeSystems.splice(draggedIndex, 1);
  const adjustedTargetIndex = sameTypeSystems.findIndex(
    (entry) => entry.id === targetId,
  );
  sameTypeSystems.splice(
    position === "after" ? adjustedTargetIndex + 1 : adjustedTargetIndex,
    0,
    draggedSystem,
  );

  let sameTypeIndex = 0;
  systems = systems.map((entry) =>
    entry.type === type ? sameTypeSystems[sameTypeIndex++] : entry,
  );
  saveSystems();
  render();
}

function setupDragReordering(
  tableBody: HTMLTableSectionElement,
  type: SystemEntry["type"],
) {
  // Only the number cell starts a drag, so every other cell stays selectable.
  tableBody.addEventListener("mousedown", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const row = target.closest("tr");
    if (row) row.draggable = target.closest(".drag-zone") !== null;
  });

  tableBody.addEventListener("dragstart", (event) => {
    const row =
      event.target instanceof HTMLTableRowElement ? event.target : null;
    const id = row?.dataset.id;
    const system = systems.find((entry) => entry.id === id);

    if (!event.dataTransfer || !row || !id || system?.type !== type) {
      event.preventDefault();
      return;
    }

    draggedSystemId = id;
    draggedSystemType = type;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", id);
    row.classList.add("system-row-dragging");
  });

  tableBody.addEventListener("dragover", (event) => {
    if (!draggedSystemId || draggedSystemType !== type || !event.dataTransfer) {
      return;
    }

    const row = getDragTargetRow(event.target);
    if (!row || row.dataset.id === draggedSystemId) return;

    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setDropIndicator(row, getDropPosition(row, event));
  });

  tableBody.addEventListener("dragleave", (event) => {
    const row = getDragTargetRow(event.target);
    const relatedTarget = event.relatedTarget as Node | null;

    if (row && relatedTarget && row.contains(relatedTarget)) return;
    row?.classList.remove("system-row-drop-before", "system-row-drop-after");
  });

  tableBody.addEventListener("drop", (event) => {
    const row = getDragTargetRow(event.target);

    if (!draggedSystemId || draggedSystemType !== type || !row?.dataset.id) {
      clearDragState(tableBody);
      return;
    }

    event.preventDefault();
    reorderSystemWithinType(
      draggedSystemId,
      row.dataset.id,
      type,
      getDropPosition(row, event),
    );
    clearDragState(tableBody);
  });

  tableBody.addEventListener("dragend", () => clearDragState(tableBody));
}

function getDragTargetRow(target: EventTarget | null) {
  return target instanceof HTMLElement
    ? target.closest<HTMLTableRowElement>("tr[data-id]")
    : null;
}

function getDropPosition(row: HTMLTableRowElement, event: DragEvent) {
  const rowBounds = row.getBoundingClientRect();
  return event.clientY > rowBounds.top + rowBounds.height / 2
    ? "after"
    : "before";
}

function setDropIndicator(
  row: HTMLTableRowElement,
  position: "before" | "after",
) {
  const tableBody = row.parentElement;
  tableBody
    ?.querySelectorAll(".system-row-drop-before, .system-row-drop-after")
    .forEach((dropRow) =>
      dropRow.classList.remove(
        "system-row-drop-before",
        "system-row-drop-after",
      ),
    );
  row.classList.add(
    position === "before" ? "system-row-drop-before" : "system-row-drop-after",
  );
}

function clearDragState(tableBody: HTMLTableSectionElement) {
  draggedSystemId = null;
  draggedSystemType = null;
  tableBody
    .querySelectorAll(
      ".system-row-dragging, .system-row-drop-before, .system-row-drop-after",
    )
    .forEach((row) =>
      row.classList.remove(
        "system-row-dragging",
        "system-row-drop-before",
        "system-row-drop-after",
      ),
    );
}

function exportSettings() {
  const settings: SettingsExport = {
    app: "wake-up-support",
    version: 1,
    exportedAt: new Date().toISOString(),
    systems,
  };
  const blob = new Blob([JSON.stringify(settings, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `wake-up-support-settings-${date}.json`;
  link.click();
  URL.revokeObjectURL(url);
  showAlert(`Exported ${systems.length} system(s).`, "success");
}

async function importSettings(file: File) {
  try {
    const importedSystems = getImportedSystems(JSON.parse(await file.text()));
    const confirmed =
      systems.length === 0 || (await confirmImport(importedSystems.length));

    if (!confirmed) return;

    systems = importedSystems;
    systemStatuses.clear();
    ajaStatuses.clear();
    saveSystems();
    render();
    void refreshStatuses();
    showAlert(`Imported ${systems.length} system(s).`, "success");
  } catch (err) {
    showAlert(err instanceof Error ? err.message : String(err), "error");
  } finally {
    importSettingsInput.value = "";
  }
}

async function scanLocalNetwork() {
  showView("scan");
  refreshScanBtn.disabled = true;
  refreshScanBtn.title = "Refreshing scan";
  refreshScanBtn.setAttribute("aria-label", "Refreshing scan");
  refreshScanBtn.setAttribute("aria-busy", "true");
  renderScanLoading();

  try {
    const result = await window.api.scanLocalNetwork();
    latestScanReport = result;
    saveScanReport();
    const warnings = await refreshStatuses();
    renderScanResults(result);
    renderScanWarnings(warnings);
  } catch (err) {
    if (latestScanReport) {
      renderLatestScanReport();
      scanSummary.textContent =
        "Unable to refresh. Showing latest scan report.";
    } else {
      scanSummary.textContent = "No scan report yet.";
      renderScanWarnings([]);
      scanTable.innerHTML = "";
      scanEmptyState.textContent =
        "Refresh failed. Try again when the network is reachable.";
      scanEmptyState.classList.remove("hidden");
    }
    showAlert(err instanceof Error ? err.message : String(err), "error");
  } finally {
    refreshScanBtn.disabled = false;
    refreshScanBtn.title = "Refresh scan";
    refreshScanBtn.setAttribute("aria-label", "Refresh scan");
    refreshScanBtn.removeAttribute("aria-busy");
  }
}

async function wakeEntries(
  entries: WolBasedSystemEntry[],
  wakeButtons: HTMLButtonElement[] = [],
) {
  if (entries.length === 0) {
    showAlert("Add a system first.", "error");
    return;
  }

  wakeButtons.forEach((button) => (button.disabled = true));
  try {
    const results = await window.api.wakeSystems(entries);
    results.forEach(addLog);
    window.setTimeout(refreshStatuses, 5000);
    startPowerTransitions(entries, results, "on");
    const failures = results.filter((result) => !result.ok);

    if (failures.length === 0 && wakeButtons.length > 0) {
      wakeButtons.forEach(showWakeSuccess);
      return;
    }

    showAlert(
      failures.length === 0
        ? `Sent wake signal to ${results.length} system(s).`
        : `Sent ${results.length - failures.length}, failed ${failures.length}.`,
      failures.length === 0 ? "success" : "error",
    );
  } catch (err) {
    showAlert(err instanceof Error ? err.message : String(err), "error");
  } finally {
    wakeButtons.forEach((button) => (button.disabled = false));
  }
}

async function powerAjaEntries(
  entries: AjaSystemEntry[],
  action: "on" | "off",
  powerButtons: HTMLButtonElement[] = [],
) {
  if (entries.length === 0) {
    showAlert("Add an AJA IPMI device first.", "error");
    return;
  }

  powerButtons.forEach((button) => (button.disabled = true));
  try {
    const results =
      action === "on"
        ? await window.api.powerOnAja(entries)
        : await window.api.powerOffAja(entries);
    results.forEach(addLog);
    window.setTimeout(refreshStatuses, 2000);
    startPowerTransitions(entries, results, action);
    const failures = results.filter((result) => !result.ok);

    if (failures.length === 0 && powerButtons.length > 0) {
      powerButtons.forEach(showWakeSuccess);
      return;
    }

    showAlert(
      failures.length === 0
        ? `Sent AJA ${action === "on" ? "power-on" : "power-off"} command to ${results.length} device(s).`
        : getFailureAlertMessage(results.length, failures),
      failures.length === 0 ? "success" : "error",
      failures.length === 0 ? 3500 : 12000,
    );
  } catch (err) {
    showAlert(err instanceof Error ? err.message : String(err), "error");
  } finally {
    powerButtons.forEach((button) => (button.disabled = false));
  }
}

async function powerOffTvuEntries(
  entries: TvuSystemEntry[],
  powerButtons: HTMLButtonElement[] = [],
) {
  if (entries.length === 0) {
    showAlert("Add a TVU Receiver first.", "error");
    return;
  }

  powerButtons.forEach((button) => (button.disabled = true));
  try {
    const results = await window.api.powerOffTvu(entries);
    results.forEach(addLog);
    window.setTimeout(refreshStatuses, 2000);
    startPowerTransitions(entries, results, "off");
    const failures = results.filter((result) => !result.ok);

    if (failures.length === 0 && powerButtons.length > 0) {
      powerButtons.forEach(showWakeSuccess);
      return;
    }

    showAlert(
      failures.length === 0
        ? `Sent shutdown command to ${results.length} TVU receiver(s).`
        : getFailureAlertMessage(results.length, failures),
      failures.length === 0 ? "success" : "error",
      failures.length === 0 ? 3500 : 12000,
    );
  } catch (err) {
    showAlert(err instanceof Error ? err.message : String(err), "error");
  } finally {
    powerButtons.forEach((button) => (button.disabled = false));
  }
}

function getFailureAlertMessage(total: number, failures: ActionResult[]) {
  const sentCount = total - failures.length;
  const details = failures
    .map((failure) => `${failure.name}: ${failure.message}`)
    .join("\n");

  return `Sent ${sentCount}, failed ${failures.length}.\n${details}`;
}

function confirmPowerOff(system: SystemEntry) {
  if (powerOffConfirmModal.open) return Promise.resolve(false);

  powerOffConfirmModal.returnValue = "";
  powerOffConfirmText.textContent = `Send a power-off command to ${system.name}?`;
  powerOffConfirmModal.showModal();

  return new Promise<boolean>((resolve) => {
    powerOffConfirmModal.addEventListener(
      "close",
      () => resolve(powerOffConfirmModal.returnValue === "off"),
      { once: true },
    );
  });
}

function confirmImport(count: number) {
  if (importConfirmModal.open) return Promise.resolve(false);

  importConfirmModal.returnValue = "";
  importConfirmText.textContent = `Import ${count} system(s)? This will replace your current list of ${systems.length}.`;
  importConfirmModal.showModal();

  return new Promise<boolean>((resolve) => {
    importConfirmModal.addEventListener(
      "close",
      () => resolve(importConfirmModal.returnValue === "import"),
      { once: true },
    );
  });
}

function confirmDeleteSystem(system: SystemEntry) {
  if (deleteConfirmModal.open) return Promise.resolve(false);

  deleteConfirmModal.returnValue = "";
  deleteConfirmText.textContent = `Delete ${system.name} from Wake Up Support?`;
  deleteConfirmModal.showModal();

  return new Promise<boolean>((resolve) => {
    deleteConfirmModal.addEventListener(
      "close",
      () => resolve(deleteConfirmModal.returnValue === "delete"),
      { once: true },
    );
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const formSystem = getFormSystem();
  const validationError = validateSystem(formSystem);
  if (validationError) {
    showSystemFormValidationError(validationError);
    return;
  }

  const editingId = editingIdInput.value;
  if (editingId) {
    systems = systems.map((system) =>
      system.id === editingId ? { ...formSystem, id: editingId } : system,
    );
  } else {
    const id = crypto.randomUUID();
    systems.push({ ...formSystem, id });
  }

  saveSystems();
  closeSystemModal();
  render();
  void refreshStatuses();
});

ajaForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formSystem = getAjaFormSystem();
  const validationError = validateSystem(formSystem);
  if (validationError) {
    showAjaFormValidationError(validationError);
    return;
  }

  const editingId = editingAjaIdInput.value;
  if (editingId) {
    systems = systems.map((system) =>
      system.id === editingId ? { ...formSystem, id: editingId } : system,
    );
  } else {
    const id = crypto.randomUUID();
    systems.push({ ...formSystem, id });
  }

  saveSystems();
  closeAjaModal();
  render();
  void refreshStatuses();
});

addSystemBtn.addEventListener("click", () => {
  resetForm("wol");
  openSystemModal();
});
addTvuBtn.addEventListener("click", () => {
  resetForm("tvu");
  openSystemModal();
});
addAjaBtn.addEventListener("click", () => {
  resetAjaForm();
  openAjaModal();
});
document
  .getElementById("empty-add-wol-btn")!
  .addEventListener("click", () => addSystemBtn.click());
document
  .getElementById("empty-add-tvu-btn")!
  .addEventListener("click", () => addTvuBtn.click());
document
  .getElementById("empty-add-aja-btn")!
  .addEventListener("click", () => addAjaBtn.click());

// Close a dialog when its backdrop is clicked. The dialog element itself has no
// padding, so a click that targets it directly landed outside the panel.
document
  .querySelectorAll<HTMLDialogElement>("dialog.modal")
  .forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  });
homeViewBtn.addEventListener("click", () => showView("home"));
showHomeBtn.addEventListener("click", () => showView("home"));
showDocsBtn.addEventListener("click", () => window.api.openDocs());
showLogBtn.addEventListener("click", () => showView("logs"));
scanNetworkBtn.addEventListener("click", () => showView("scan"));
refreshScanBtn.addEventListener("click", () => {
  void scanLocalNetwork();
});
exportSettingsBtn.addEventListener("click", exportSettings);
importSettingsBtn.addEventListener("click", () => importSettingsInput.click());
importSettingsInput.addEventListener("change", () => {
  const file = importSettingsInput.files?.[0];
  if (file) {
    void importSettings(file);
  }
});
([nameInput, macInput, ipInput, broadcastInput, portInput] as const).forEach(
  (input) => input.addEventListener("input", clearSystemFormValidation),
);
(
  [ajaNameInput, ipmiIpInput, ajaIpInput, ipmiUserInput, ipmiPassInput] as const
).forEach((input) => input.addEventListener("input", clearAjaFormValidation));
cancelEditBtn.addEventListener("click", closeSystemModal);
cancelAjaEditBtn.addEventListener("click", closeAjaModal);
toggleIpmiPassBtn.addEventListener("click", () => {
  const showingPassword = ipmiPassInput.type === "text";
  ipmiPassInput.type = showingPassword ? "password" : "text";
  toggleIpmiPassBtn.title = showingPassword ? "Show password" : "Hide password";
  toggleIpmiPassBtn.setAttribute(
    "aria-label",
    showingPassword ? "Show password" : "Hide password",
  );
});
systemModal.addEventListener("cancel", () => resetForm());
systemModal.addEventListener("close", () => resetForm());
ajaModal.addEventListener("cancel", () => resetAjaForm());
ajaModal.addEventListener("close", () => resetAjaForm());

scanTable.addEventListener("click", (event) => {
  const target = event.target as HTMLElement;
  const button = target.closest(
    "button.add-scanned-device",
  ) as HTMLButtonElement | null;

  if (!button) return;

  editingIdInput.value = "";
  nameInput.value = button.dataset.name || "";
  macInput.value = button.dataset.mac ?? "";
  ipInput.value = button.dataset.ip ?? "";
  broadcastInput.value = getBroadcastAddress(button.dataset.ip ?? "");
  portInput.value = "9";
  applySystemModalLabels("wol", false);
  openSystemModal();
});

setupDragReordering(ajaTable, "aja-ipmi");
setupDragReordering(tvuTable, "tvu");
setupDragReordering(systemsTable, "wol");

async function handleWolTableClick(event: MouseEvent) {
  const target = event.target as HTMLElement;
  const button = target.closest("button");
  if (!button) return;

  const id = button.dataset.id;
  const system = systems.find((entry) => entry.id === id);
  if (!id || !system) return;

  if (button.classList.contains("wake-one") && isWolBasedSystem(system)) {
    void wakeEntries([system], [button]);
  }

  if (button.classList.contains("power-off-tvu") && isTvuSystem(system)) {
    if (!system.ipAddress) {
      showAlert(
        "Set an IP address for this TVU Receiver before shutting it down.",
        "error",
      );
      return;
    }

    const confirmed = await confirmPowerOff(system);
    if (!confirmed) return;

    void powerOffTvuEntries([system], [button]);
  }

  if (button.classList.contains("edit-one") && isWolBasedSystem(system)) {
    editingIdInput.value = system.id;
    nameInput.value = system.name;
    macInput.value = system.macAddress;
    ipInput.value = system.ipAddress ?? "";
    broadcastInput.value = system.broadcastAddress;
    portInput.value = String(system.port);
    sshUserInput.value = isTvuSystem(system)
      ? (system.sshUser ?? "root")
      : "root";
    applySystemModalLabels(system.type, true);
    openSystemModal();
  }

  if (button.classList.contains("delete-one")) {
    const confirmed = await confirmDeleteSystem(system);
    if (!confirmed) return;

    const row = button.closest("tr");
    const removeSystem = () => {
      systems = systems.filter((entry) => entry.id !== id);
      systemStatuses.delete(id);
      ajaStatuses.delete(id);
      saveSystems();
      render();
    };

    if (!row) {
      removeSystem();
      return;
    }

    row.querySelectorAll("button").forEach((rowButton) => {
      rowButton.disabled = true;
    });
    row.classList.add("system-row-removing");
    window.setTimeout(removeSystem, DELETE_ANIMATION_MS);
  }
}

systemsTable.addEventListener("click", (event) => {
  void handleWolTableClick(event);
});
tvuTable.addEventListener("click", (event) => {
  void handleWolTableClick(event);
});

ajaTable.addEventListener("click", (event) => {
  void (async () => {
    const target = event.target as HTMLElement;
    const button = target.closest("button");
    if (!button) return;

    const id = button.dataset.id;
    const system = systems.find((entry) => entry.id === id);
    if (!id || !system || !isAjaSystem(system)) return;

    if (button.classList.contains("power-on-aja")) {
      void powerAjaEntries([system], "on", [button]);
    }

    if (button.classList.contains("power-off-aja")) {
      const confirmed = await confirmPowerOff(system);
      if (!confirmed) return;

      void powerAjaEntries([system], "off", [button]);
    }

    if (button.classList.contains("edit-aja")) {
      editingAjaIdInput.value = system.id;
      ajaNameInput.value = system.name;
      ipmiIpInput.value = system.ipmiIp;
      ajaIpInput.value = system.ipAddress ?? "";
      ipmiUserInput.value = system.username;
      ipmiPassInput.value = system.password;
      ajaModalTitle.textContent = "Edit AJA Bridge Live";
      saveAjaBtn.textContent = "Save Changes";
      openAjaModal();
    }

    if (button.classList.contains("delete-one")) {
      const confirmed = await confirmDeleteSystem(system);
      if (!confirmed) return;

      const row = button.closest("tr");
      const removeSystem = () => {
        systems = systems.filter((entry) => entry.id !== id);
        ajaStatuses.delete(id);
        saveSystems();
        render();
      };

      if (!row) {
        removeSystem();
        return;
      }

      row.querySelectorAll("button").forEach((rowButton) => {
        rowButton.disabled = true;
      });
      row.classList.add("system-row-removing");
      window.setTimeout(removeSystem, DELETE_ANIMATION_MS);
    }
  })();
});

document.getElementById("clear-log-btn")!.addEventListener("click", () => {
  logEntries = [];
  saveLogs();
  renderLog();
});

async function refreshStatuses(showResultAlert = false): Promise<string[]> {
  if (statusCheckInProgress) return [];

  const wolSystems = systems.filter(isWolBasedSystem);
  const ajaSystems = systems.filter(isAjaSystem);

  if (wolSystems.length === 0 && ajaSystems.length === 0) {
    systemStatuses.clear();
    ajaStatuses.clear();
    render();
    return [];
  }

  statusCheckInProgress = true;
  wolSystems.forEach((system) => {
    const currentStatus = systemStatuses.get(system.id);
    systemStatuses.set(system.id, {
      id: system.id,
      ipStatus: system.ipAddress
        ? (currentStatus?.ipStatus ?? "checking")
        : "unknown",
      macStatus: currentStatus?.macStatus ?? "checking",
      actualMacForIp: currentStatus?.actualMacForIp,
      ipsForMac: currentStatus?.ipsForMac ?? [],
    });
  });
  ajaSystems.forEach((system) => {
    const currentIpStatus = systemStatuses.get(system.id);
    const currentStatus = ajaStatuses.get(system.id);
    systemStatuses.set(system.id, {
      id: system.id,
      ipStatus: system.ipAddress
        ? (currentIpStatus?.ipStatus ?? "checking")
        : "unknown",
      macStatus: "unknown",
      ipsForMac: [],
    });
    ajaStatuses.set(system.id, {
      id: system.id,
      powerStatus: currentStatus?.powerStatus ?? "checking",
      message: currentStatus?.message,
    });
  });
  render();

  let warningDetails: string[] = [];

  try {
    const statusRequests: SystemStatusRequest[] = [
      ...wolSystems.map(({ id, macAddress, ipAddress }) => ({
        id,
        macAddress,
        ipAddress,
      })),
      ...ajaSystems.map(({ id, ipAddress }) => ({ id, ipAddress })),
    ];

    const [statusResults, ajaResults] = await Promise.all([
      statusRequests.length > 0
        ? window.api.checkSystemStatuses(statusRequests)
        : Promise.resolve([]),
      ajaSystems.length > 0
        ? window.api.checkAjaStatuses(ajaSystems)
        : Promise.resolve([]),
    ]);

    statusResults.forEach((result) => systemStatuses.set(result.id, result));
    ajaResults.forEach((result) => ajaStatuses.set(result.id, result));
    render();
    warningDetails = getMappingWarningDetails(statusResults);

    if (activeView === "scan" && latestScanReport) {
      renderScanResults(latestScanReport);
      renderScanWarnings(warningDetails);
    }

    if (showResultAlert) {
      showAlert(
        warningDetails.length === 0
          ? "IP and MAC mappings checked."
          : `Found ${warningDetails.length} mapping warning(s):\n${warningDetails.join("\n")}`,
        warningDetails.length === 0 ? "success" : "error",
        warningDetails.length === 0 ? 3500 : 12000,
      );
    }

    return warningDetails;
  } catch {
    wolSystems.forEach((system) =>
      systemStatuses.set(system.id, {
        id: system.id,
        ipStatus: system.ipAddress ? "offline" : "unknown",
        macStatus: "offline",
        ipsForMac: [],
      }),
    );
    ajaSystems.forEach((system) => {
      systemStatuses.set(system.id, {
        id: system.id,
        ipStatus: system.ipAddress ? "offline" : "unknown",
        macStatus: "unknown",
        ipsForMac: [],
      });
      ajaStatuses.set(system.id, {
        id: system.id,
        powerStatus: "unreachable",
      });
    });
    render();
    return [];
  } finally {
    statusCheckInProgress = false;
  }
}

function getMappingWarningDetails(results: SystemStatusResult[]) {
  return results.flatMap((result) => {
    const system = systems.find((entry) => entry.id === result.id);
    if (!system) return [];

    const rowNumber = systems.findIndex((entry) => entry.id === result.id) + 1;
    const warnings = getMappingWarnings(system, result);

    return warnings.map(
      (warning) => `Row ${rowNumber} (${system.name}): ${warning}`,
    );
  });
}

const updateText = document.getElementById("update-text")!;
const updateBtn = document.getElementById("update-btn")!;
const updateDownloadBtn = document.getElementById("update-download-btn")!;
const updateDismissBtn = document.getElementById("update-dismiss-btn")!;
const updateProgress = document.getElementById(
  "update-progress",
) as HTMLProgressElement;
const updateToast = document.getElementById("update-toast")!;

window.api.onUpdateAvailable((version: string) => {
  updateToast.classList.remove("hidden");
  updateText.textContent = `Version ${version} is ready to download.`;
  updateProgress.classList.add("hidden");
  updateBtn.classList.add("hidden");
  updateDownloadBtn.classList.remove("hidden");
  updateDismissBtn.classList.remove("hidden");
});

window.api.onUpdateProgress((p: number) => {
  updateProgress.value = p;
  updateText.textContent = `Downloading: ${p.toFixed(1)}%`;
});

window.api.onUpdateReady(() => {
  updateText.textContent = "Downloaded";
  updateProgress.classList.add("hidden");
  updateBtn.classList.remove("hidden");
  updateDownloadBtn.classList.add("hidden");
  updateDismissBtn.classList.add("hidden");
});

updateDownloadBtn.addEventListener("click", () => {
  updateText.textContent = "Downloading...";
  updateProgress.value = 0;
  updateProgress.classList.remove("hidden");
  updateDownloadBtn.classList.add("hidden");
  updateDismissBtn.classList.add("hidden");
  window.api.downloadUpdate();
});
updateDismissBtn.addEventListener("click", () =>
  updateToast.classList.add("hidden"),
);
updateBtn.addEventListener("click", () => window.api.installUpdate());

const zoomContainer = document.getElementById("zoom-ui") as HTMLDivElement;
const zoomLabel = document.getElementById("zoom-level") as HTMLSpanElement;
let hideTimer: number | null = null;

function showZoom(z: number) {
  zoomLabel.textContent = `${Math.round(z * 100)}%`;
  zoomContainer.classList.remove("hidden");
  requestAnimationFrame(() => {
    zoomContainer.classList.remove("scale-90", "opacity-0");
    zoomContainer.classList.add("scale-100", "opacity-100");
  });

  if (hideTimer) clearTimeout(hideTimer);
  hideTimer = window.setTimeout(() => {
    zoomContainer.classList.add("opacity-0");
    setTimeout(() => zoomContainer.classList.add("hidden"), 200);
  }, 2500);
}

document
  .getElementById("zoom-in")!
  .addEventListener("click", () => window.api.zoomIn());
document
  .getElementById("zoom-out")!
  .addEventListener("click", () => window.api.zoomOut());
window.api.onZoomChanged(showZoom);

window.addEventListener("keydown", (event) => {
  if (!event.ctrlKey && !event.metaKey) return;

  if (event.key === "=" || event.key === "+") {
    event.preventDefault();
    window.api.zoomIn();
  }
  if (event.key === "-") {
    event.preventDefault();
    window.api.zoomOut();
  }
  if (event.code === "Digit0" || event.code === "Numpad0") {
    event.preventDefault();
    window.api.zoomReset();
  }
});

resetForm();
resetAjaForm();
render();
renderLog();
void refreshStatuses();
window.setInterval(refreshStatuses, 10000);
