import docker
from docker.errors import DockerException


def GetDockerInfo():

    try:
        client = docker.from_env(timeout=5)

        client.ping()

        info = client.info()

        return {
            "status": "Connected",
            "version": client.version()["Version"],
            "total_containers": info.get("Containers", 0),
            "running_containers": info.get("ContainersRunning", 0),
            "images": info.get("Images", 0)
        }

    except DockerException as error:

        return {
            "status": "Disconnected",
            "error": str(error)
        }
        