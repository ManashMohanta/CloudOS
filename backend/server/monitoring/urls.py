from django.urls import path
from . import views

urlpatterns = [

    # System APIs
    path('system/', views.SystemInfo, name='system_info'),
    path('metrics/', views.SystemMetrics, name='system_metrics'),

    # Server Management APIs
    path('servers/', views.ServerList, name='server_list'),
    path('servers/<int:pk>/', views.ServerDetail, name='server_detail'),
    path('servers/<int:pk>/health/', views.ServerHealth, name='server_health'),

    # Docker Management APIs
    path('docker/', views.DockerInfo, name='docker_info'),
    path('docker/containers/', views.DockerContainers, name='docker_containers'),
    
        # Docker Image Management APIs
    path(
        'docker/images/',
        views.DockerImages,
        name='docker_images'
    ),

    path(
        'docker/images/<str:image_id>/',
        views.DockerImageDetails,
        name='docker_image_details'
    ),

    # Docker Container Details API
    path(
        'docker/containers/<str:container_id>/details/',
        views.DockerContainerDetails,
        name='docker_container_details'
    ),

    # Docker Container Logs API
    path(
        'docker/containers/<str:container_id>/logs/',
        views.DockerContainerLogs,
        name='docker_container_logs'
    ),

    # Docker Container Action API
    path(
        'docker/containers/<str:container_id>/<str:action>/',
        views.DockerContainerAction,
        name='docker_container_action'
    ),

    # Docker Container Remove API
    path(
        'docker/containers/<str:container_id>/',
        views.DockerContainerRemove,
        name='docker_container_remove'
    ),
]