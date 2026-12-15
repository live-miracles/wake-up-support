# TVU Receiver & Linux: Wake-on-LAN and SSH

Prepare the TVU Receiver (or Linux server) BIOS and network settings for Wake-on-LAN, then optionally configure key-based SSH login if you want to use the **Off** button.

## 1. Enable Wake-on-LAN in BIOS/UEFI (TVU VS3500 V5)

1. Power on the receiver and press **Delete** at the boot logo to enter BIOS.
2. Press **F6** to switch to **Advanced Mode**, then go to **Advanced** → **ACPI Configuration**.
3. Set **I219 LAN Power On** to **Enabled**.
4. Set **PCIE Devices Power On** to **Enabled**.
5. Press **F10** to save and exit.

_(Note: These BIOS option names apply to the VS3500 V5 board; other models may place Wake-on-LAN under Power Management or ACPI.)_

## 2. Enable Wake-on-LAN on Linux

Log in to the Linux server and check your wired network interface (for example `eth0`, `enp0s31f6`, or `eno1`):

```sh
ip -brief link
```

Check whether Wake-on-LAN (`Wake-on: g`) is enabled on that interface:

```sh
sudo ethtool <interface>
```

If `Wake-on` is `d` (disabled), enable magic-packet wake (`g`):

```sh
sudo ethtool -s <interface> wol g
```

To make it persistent across reboots:

- **NetworkManager (`nmcli`):**

  ```sh
  nmcli connection show
  nmcli connection modify "<connection-name>" 802-3-ethernet.wake-on-lan magic
  ```
- **Netplan** (`/etc/netplan/*.yaml`): add `wakeonlan: true` under the Ethernet interface, then run `sudo netplan apply`.

## 3. Configure SSH keys (for the Off button)

The **Off** button runs `ssh -o ConnectTimeout=5 -o BatchMode=yes <user>@<ip> "shutdown -h now"` from Windows, which requires trusted host keys and passwordless key-based login.

### Generate and copy your public key on Windows

Open PowerShell on the Windows PC:

```powershell
# Generate an Ed25519 key pair (skip if you already have one)
ssh-keygen -t ed25519

# Print the full public key line (starts with ssh-ed25519 ...)
Get-Content $env:USERPROFILE\.ssh\id_ed25519.pub
```

Connect once to trust the server's host key in `%USERPROFILE%\.ssh\known_hosts` (type `yes` when prompted):

```powershell
ssh <user>@<server-ip>
```

### Add the public key on Linux

On the Linux server (logged in as `<user>`), add the **entire** `ssh-ed25519 ...` line on a single line and set strict permissions:

```sh
chmod 755 ~
mkdir -p ~/.ssh
chmod 700 ~/.ssh
echo "<PASTE_FULL_PUBLIC_KEY_HERE>" >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
```

Verify that Linux parses the key cleanly and prints its fingerprint:

```sh
ssh-keygen -lf ~/.ssh/authorized_keys
```

_(If `ssh-keygen -lf` says `is not a public key file`, check for line breaks or `I` vs `l` typos in the pasted key.)_

### Permissions required for remote shutdown

- **Using `root`:** Ensure `/etc/ssh/sshd_config` allows key-based root login:

  ```text
  PubkeyAuthentication yes
  PermitRootLogin prohibit-password
  ```

  Then reload SSH:

  ```sh
  sudo systemctl reload sshd || sudo systemctl reload ssh
  ```
- **Using a non-root user (e.g. `tvu_op`):** Linux polkit blocks non-root users from running `shutdown -h now` over SSH (`Interactive authentication required`). An admin (`root`) must add a polkit rule such as `/etc/polkit-1/rules.d/10-tvu-op-poweroff.rules`:

  ```javascript
  polkit.addRule(function (action, subject) {
    if (
      (action.id === "org.freedesktop.login1.power-off" ||
        action.id === "org.freedesktop.login1.power-off-multiple-sessions") &&
      subject.user === "tvu_op"
    ) {
      return polkit.Result.YES;
    }
  });
  ```

  If you don't have `root`/admin access on the TVU appliance, you can still use Wake Up Support's **On** button and shut down the receiver from its web interface.

### Test from Windows

```powershell
ssh -o BatchMode=yes <user>@<server-ip> "echo ok"
```

If it prints `ok` without asking for a password, key-based SSH is ready.

## 4. Add the TVU Receiver in the app

Click **TVU** and enter:

- **System name** (for example `TVU Receiver 1`)
- **MAC address** of the onboard I219 LAN port
- **IP address** (used for status checks and SSH **Off**)
- **Broadcast address** (for example `192.168.154.255`) and **Port** (`9`)
- **SSH user** (`root` or your configured SSH user)
