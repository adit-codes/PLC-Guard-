import subprocess

WEBSERVER = "/workdir/webserver"   # OpenPLC's folder inside the Docker container


def run_in_container(container: str, command: list, timeout: float) -> str:
    """Run a command inside the container and return what it prints."""
    done = subprocess.run(
        ["docker", "exec", container] + command,
        capture_output=True,
        text=True,
        timeout=timeout,
    )
    if done.returncode != 0:
        raise Exception(f"docker exec failed: {done.stderr.strip()}")
    return done.stdout


def read_program(container: str, timeout: float = 3.0) -> str:
    """Return the program OpenPLC is currently running."""
    # Step 1: which file is active?
    file_name = run_in_container(container, ["cat", f"{WEBSERVER}/active_program"], timeout).strip()

    # Step 2: read that file
    code = run_in_container(container, ["cat", f"{WEBSERVER}/st_files/{file_name}"], timeout)
    return code