import docker
from docker.errors import DockerException, NotFound, APIError


# 1. Get Docker Engine Information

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


# 2. Get All Docker Containers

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


# 3. Docker Container Actions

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


# 4. Get Individual Container Details

def GetDockerContainerDetails(container_id):

    try:
        client = docker.from_env(timeout=5)

        container = client.containers.get(container_id)
        container.reload()

        attrs = container.attrs

        return {
            "status": "Success",
            "id": container.short_id,
            "name": container.name,
            "image": container.image.tags[0]
                if container.image.tags else "Unknown",
            "container_status": container.status,
            "created": attrs.get("Created", ""),
            "ports": attrs.get("NetworkSettings", {}).get("Ports", {}),
            "restart_policy": attrs.get("HostConfig", {}).get(
                "RestartPolicy", {}
            ),
            "command": attrs.get("Config", {}).get("Cmd", [])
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


# 5. Get Container Logs

def GetDockerContainerLogs(container_id):

    try:
        client = docker.from_env(timeout=5)

        container = client.containers.get(container_id)

        logs = container.logs(
            tail=200,
            timestamps=True
        ).decode("utf-8", errors="replace")

        return {
            "status": "Success",
            "container_id": container.short_id,
            "logs": logs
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
        # 6. Get All Docker Images

def GetDockerImages():

    try:
        client = docker.from_env(timeout=5)

        client.ping()

        images = client.images.list()

        image_data = []

        for image in images:

            attrs = image.attrs

            image_data.append({
                "id": image.short_id,
                "tags": image.tags,
                "created": attrs.get("Created", ""),
                "size": attrs.get("Size", 0)
            })

        return {
            "status": "Success",
            "total_images": len(image_data),
            "images": image_data
        }

    except (DockerException, APIError) as error:

        return {
            "status": "Error",
            "message": str(error),
            "total_images": 0,
            "images": []
        }
        # 7. Get Individual Docker Image Details

def GetDockerImageDetails(image_id):

    try:
        client = docker.from_env(timeout=5)

        image = client.images.get(image_id)

        attrs = image.attrs

        return {
            "status": "Success",
            "id": image.short_id,
            "tags": image.tags,
            "created": attrs.get("Created", ""),
            "size": attrs.get("Size", 0),
            "os": attrs.get("Os", ""),
            "architecture": attrs.get("Architecture", ""),
            "config": attrs.get("Config", {})
        }

    except NotFound:

        return {
            "status": "Error",
            "message": "Docker image not found."
        }

    except (DockerException, APIError) as error:

        return {
            "status": "Error",
            "message": str(error)
        }