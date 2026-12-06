"""Reads ONE OpenPLC: its program (through Docker) and its live values (through Modbus).
READ-ONLY: nothing in this file ever writes to the PLC."""
import subprocess
from datetime import datetime, timezone

from pymodbus.client import ModbusTcpClient

WEBSERVER = "/workdir/webserver"   # OpenPLC's folder inside the Docker container


class FetchError(Exception):
    """A read failed. category is ONE short word the rest of the system can rely on:
    timeout, unreachable, bad_reply, not_supported"""

    def __init__(self, category: str, detail: str = ""):
        super().__init__(f"{category}: {detail}")
        self.category = category
        self.detail = detail


# ---------------- the program (through Docker) ----------------

def run_in_container(container: str, command: list, timeout: float) -> str:
    """Run a command inside the container and return what it prints."""
    try:
        done = subprocess.run(["docker", "exec", container] + command,
                              capture_output=True, text=True, timeout=timeout)
    except subprocess.TimeoutExpired:
        raise FetchError("timeout", f"docker exec took longer than {timeout} s")
    except FileNotFoundError:
        raise FetchError("unreachable", "the docker command is not installed")
    if done.returncode != 0:
        raise FetchError("unreachable", done.stderr.strip()[:200] or "docker exec failed")
    return done.stdout


def read_program(container: str, timeout: float = 3.0):
    """Return (program text, time the program file was last changed)."""
    file_name = run_in_container(container, ["cat", f"{WEBSERVER}/active_program"], timeout).strip()
    if not file_name:
        raise FetchError("bad_reply", "active_program is empty")
    path = f"{WEBSERVER}/st_files/{file_name}"
    code = run_in_container(container, ["cat", path], timeout)
    changed = run_in_container(container, ["stat", "-c", "%Y", path], timeout).strip()   # seconds since 1970
    changed_at = datetime.fromtimestamp(int(changed), timezone.utc).isoformat(timespec="seconds")
    return code, changed_at


# ---------------- live values (through Modbus) ----------------

def modbus_location(address: str):
    """'%QX0.1' -> ('coil', 1)      '%MW0' -> ('register', 1024)"""
    if address.startswith("%QX"):
        byte, bit = address[3:].split(".")
        return "coil", int(byte) * 8 + int(bit)
    if address.startswith("%MW"):
        return "register", 1024 + int(address[3:])
    raise FetchError("not_supported", f"address {address} is not supported yet")


def read_readings(host: str, port: int, tags: dict, timeout: float = 3.0) -> dict:
    """Read the live value of every tag over Modbus."""
    client = ModbusTcpClient(host, port=port, timeout=timeout)
    try:
        if not client.connect():
            raise FetchError("unreachable", f"Modbus at {host}:{port} is not answering")
        readings = {}
        for name, address in tags.items():
            kind, index = modbus_location(address)
            if kind == "coil":
                reply = client.read_coils(index, count=1)
            else:
                reply = client.read_holding_registers(index, count=1)
            if reply.isError():
                raise FetchError("bad_reply", f"Modbus refused to read {name} at {address}")
            readings[name] = bool(reply.bits[0]) if kind == "coil" else reply.registers[0]
        return readings
    except (ConnectionError, OSError) as error:          # e.g. "Connection reset by peer"
        raise FetchError("unreachable", f"Modbus connection dropped: {error}")
    finally:
        client.close()


# ---------------- the connector: one call reads everything ----------------

class OpenPLCConnector:
    def __init__(self, config: dict, timeout: float = 3.0):
        self.config = config
        self.timeout = timeout

    def read(self):
        """Return (code, readings, last_upload_from, last_upload_at)."""
        code, changed_at = read_program(self.config["container"], self.timeout)
        readings = read_readings(self.config.get("host", "localhost"),
                                 self.config.get("modbus_port", 502),
                                 self.config.get("tags", {}), self.timeout)
        # OpenPLC does not record WHO uploaded a program, so that part is None
        return code, readings, None, changed_at