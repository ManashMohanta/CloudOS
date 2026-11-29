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
def GetDockerContainers():
    try:
        client = docker.from_env(timeout=5)

        client.ping()

        containers = client.containers.list(all=True)

        container_data = []

        for container in containers:
            container.reload()

            container_data.append({
                "id": container.short_id,
                "name": container.name,
                "image": container.image.tags[0]
                    if container.image.tags else "Unknown",
                "status": container.status,
                "created": container.attrs.get("Created", "")
            })

        return {
            "status": "Connected",
            "total_containers": len(container_data),
            "containers": container_data
        }

    except DockerException as error:
        return {
            "status": "Disconnected",
            "error": str(error),
            "total_containers": 0,
            "containers": []
        }