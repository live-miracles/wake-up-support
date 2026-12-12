import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

type ExecFileError = Error & {
  code?: number | string;
  killed?: boolean;
  signal?: NodeJS.Signals;
  stdout?: string;
  stderr?: string;
};

export type TvuPowerOffRequest = {
  name: string;
  ipAddress?: string;
  sshUser?: string;
};

export type TvuPowerOffResult = {
  name: string;
  ok: boolean;
  message: string;
};

export async function powerOffTvuReceiver(
  request: TvuPowerOffRequest,
): Promise<TvuPowerOffResult> {
  const ipAddress = request.ipAddress?.trim();
  if (!ipAddress) {
    return {
      name: request.name,
      ok: false,
      message:
        "Set an IP address for this TVU Receiver to shut it down over SSH.",
    };
  }

  const sshUser = request.sshUser?.trim() || "root";

  try {
    await execFileAsync(
      "ssh",
      [
        "-o",
        "ConnectTimeout=5",
        "-o",
        "BatchMode=yes",
        `${sshUser}@${ipAddress}`,
        "shutdown -h now",
      ],
      {
        windowsHide: true,
        timeout: 10000,
      },
    );

    return {
      name: request.name,
      ok: true,
      message: `Shutdown command sent to ${request.name} (${sshUser}@${ipAddress}).`,
    };
  } catch (err) {
    const execErr = err as ExecFileError;
    const stderr = execErr.stderr?.trim() ?? "";

    // Remote sshd can close the connection abruptly as the host halts.
    if (/closed by remote host/i.test(stderr)) {
      return {
        name: request.name,
        ok: true,
        message: `Shutdown command sent to ${request.name} (${sshUser}@${ipAddress}).`,
      };
    }

    return {
      name: request.name,
      ok: false,
      message: formatSshError(execErr, sshUser, ipAddress),
    };
  }
}

function formatSshError(
  err: ExecFileError,
  sshUser: string,
  ipAddress: string,
): string {
  if (err.code === "ENOENT") {
    return "OpenSSH client (ssh) was not found on this Windows PC.";
  }

  const stderr = err.stderr?.trim();
  if (stderr) {
    if (/permission denied|host key verification failed/i.test(stderr)) {
      return `SSH authentication failed for ${sshUser}@${ipAddress}. Ensure key-based SSH login is configured. Details: ${stderr}`;
    }
    return `SSH shutdown failed for ${sshUser}@${ipAddress}: ${stderr}`;
  }

  return err.message || `SSH shutdown failed for ${sshUser}@${ipAddress}.`;
}
