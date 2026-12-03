import docker
from docker.errors import DockerException, NotFound, APIError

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
        from docker.errors import NotFound, APIError


def GetDockerContainerAction(container_id, action):

    try:
        client = docker.from_env(timeout=5)

        container = client.containers.get(container_id)

        if action == "start":
            container.start()

        elif action == "stop":
            container.stop(timeout=10)

        elif action == "restart":
            container.restart(timeout=10)

        elif action == "remove":

            if container.status == "running":
                return {
                    "status": "Error",
                    "message": "Stop the container before removing it."
                }

            container.remove()

        else:
            return {
                "status": "Error",
                "message": "Invalid container action."
            }

        return {
            "status": "Success",
            "action": action,
            "container_id": container.short_id,
            "message": f"Container {action} successful."
        }

    except NotFound:
        return {
            "status": "Error",
            "message": "Container not found."
        }

    except (DockerException, APIError) as error:
        return {
            "status": "Error",
            "message": str(error)
        }