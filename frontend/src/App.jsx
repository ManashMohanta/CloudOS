import { useEffect, useState } from 'react'

import {
  Activity,
  Server,
  LayoutDashboard,
  Box,
  ChartNoAxesCombined,
  FileText,
  Settings,
  Bell,
  Search,
  Cpu,
  HardDrive,
  Wifi,
  Clock,
  RefreshCw,
  CircleCheck,
  CircleAlert,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Trash2,
  X,
  Pencil,
} from 'lucide-react'

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import './App.css'


function App() {

  const [metrics, setMetrics] = useState(null)

  const [dockerInfo, setDockerInfo] = useState(null)
  const [dockerError, setDockerError] = useState('')
  const [dockerLoading, setDockerLoading] = useState(false)

  const [dockerContainers, setDockerContainers] = useState([])
  const [containersLoading, setContainersLoading] = useState(false)
  const [containersError, setContainersError] = useState('')
  // Docker Image Management States
const [dockerImages, setDockerImages] = useState([])
const [imagesLoading, setImagesLoading] = useState(false)
const [imagesError, setImagesError] = useState('')

const [selectedImage, setSelectedImage] = useState(null)
const [imageDetails, setImageDetails] = useState(null)
const [imageDetailsLoading, setImageDetailsLoading] = useState(false)
const [imageDetailsError, setImageDetailsError] = useState('')
  const [containerActionLoading, setContainerActionLoading] = useState({})
  const [containerActionMessage, setContainerActionMessage] = useState('')
  // Docker Container Details & Logs States
const [selectedContainer, setSelectedContainer] = useState(null)

const [containerDetails, setContainerDetails] = useState(null)
const [containerDetailsLoading, setContainerDetailsLoading] = useState(false)
const [containerDetailsError, setContainerDetailsError] = useState('')

const [containerLogs, setContainerLogs] = useState('')
const [containerLogsLoading, setContainerLogsLoading] = useState(false)
const [containerLogsError, setContainerLogsError] = useState('')

  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const [activePage, setActivePage] = useState('Overview')

  // Server Management States
  const [servers, setServers] = useState([])
  const [serverLoading, setServerLoading] = useState(false)
  const [serverError, setServerError] = useState('')
  const [serverHealth, setServerHealth] = useState({})

  const [showForm, setShowForm] = useState(false)
  const [selectedServer, setSelectedServer] = useState(null)
  const [editingServerId, setEditingServerId] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    host: '',
    port: 22,
    environment: 'Development',
  })


  // Fetch System Metrics
  async function FetchMetrics() {

    try {

      const response = await fetch('/api/metrics/')

      if (!response.ok) {
        throw new Error('Metrics API request failed')
      }

      const data = await response.json()

      setMetrics(data)
      setError(false)

      setHistory(previous => {

        const newPoint = {
          time: new Date().toLocaleTimeString(),
          cpu: data.cpu_usage,
          ram: data.memory.usage_percent,
        }

        return [...previous, newPoint].slice(-15)

      })

    } catch (err) {

      console.error('Metrics API error:', err)
      setError(true)

    } finally {

      setLoading(false)

    }

  }


  // Fetch Docker Information
  async function FetchDockerInfo() {

    setDockerLoading(true)
    setDockerError('')

    try {

      const response = await fetch('/api/docker/')

      if (!response.ok) {
        throw new Error('Docker API request failed')
      }

      const data = await response.json()

      setDockerInfo(data)

    } catch (err) {

      console.error('Docker API error:', err)
      setDockerError('Unable to fetch Docker information')

    } finally {

      setDockerLoading(false)

    }

  }
  // Fetch All Docker Images
async function FetchDockerImages() {

    setImagesLoading(true)
    setImagesError('')

    try {

      const response = await fetch('/api/docker/images/')

      if (!response.ok) {
        throw new Error('Docker Images API request failed')
      }

      const data = await response.json()

      setDockerImages(data.images || [])

    } catch (err) {

      console.error('Docker Images API error:', err)
      setImagesError('Unable to fetch Docker images')

    } finally {

      setImagesLoading(false)

    }

}


// Fetch Individual Docker Image Details
async function FetchDockerImageDetails(imageId) {

    setSelectedImage(imageId)
    setImageDetails(null)
    setImageDetailsError('')
    setImageDetailsLoading(true)

    try {

      const response = await fetch(
        `/api/docker/images/${encodeURIComponent(imageId)}/`
      )

      if (!response.ok) {
        throw new Error('Docker Image Details API request failed')
      }

      const data = await response.json()

      setImageDetails(data)

    } catch (err) {

      console.error('Docker Image Details API error:', err)
      setImageDetailsError('Unable to fetch image details')

    } finally {

      setImageDetailsLoading(false)

    }

}


  // Fetch Docker Containers
  async function FetchDockerContainers() {

    setContainersLoading(true)
    setContainersError('')

    try {

      const response = await fetch('/api/docker/containers/')

      if (!response.ok) {
        throw new Error('Docker Containers API request failed')
      }

      const data = await response.json()

      setDockerContainers(data.containers || [])

    } catch (err) {

      console.error('Docker Containers API error:', err)
      setContainersError('Unable to fetch Docker containers')

    } finally {

      setContainersLoading(false)

    }

  }
  // Fetch Docker Container Details
async function FetchContainerDetails(containerId) {

  setSelectedContainer(containerId)
  setContainerDetails(null)
  setContainerDetailsError('')
  setContainerDetailsLoading(true)

  try {

    const response = await fetch(
      `/api/docker/containers/${containerId}/details/`
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to fetch container details')
    }

    setContainerDetails(data)

  } catch (err) {

    console.error('Container Details API error:', err)
    setContainerDetailsError(err.message)

  } finally {

    setContainerDetailsLoading(false)

  }

}


// Fetch Docker Container Logs
async function FetchContainerLogs(containerId) {

  setSelectedContainer(containerId)
  setContainerLogs('')
  setContainerLogsError('')
  setContainerLogsLoading(true)

  try {

    const response = await fetch(
      `/api/docker/containers/${containerId}/logs/`
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to fetch container logs')
    }

    setContainerLogs(data.logs || 'No logs available')

  } catch (err) {

    console.error('Container Logs API error:', err)
    setContainerLogsError(err.message)

  } finally {

    setContainerLogsLoading(false)

  }

}


// Close Container Details & Logs
function CloseContainerViewer() {

  setSelectedContainer(null)
  setContainerDetails(null)
  setContainerLogs('')

  setContainerDetailsError('')
  setContainerLogsError('')

}
  // Handle Docker Container Actions
async function HandleContainerAction(containerId, action) {

  setContainerActionMessage('')

  const confirmed = action === 'remove'
    ? window.confirm(
        'Are you sure you want to remove this stopped container?'
      )
    : true

  if (!confirmed) return

  setContainerActionLoading(previous => ({
    ...previous,
    [containerId]: action,
  }))

  try {

    const url = action === 'remove'
      ? `/api/docker/containers/${containerId}/`
      : `/api/docker/containers/${containerId}/${action}/`

    const response = await fetch(url, {
      method: action === 'remove' ? 'DELETE' : 'POST',
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Container action failed')
    }

    setContainerActionMessage(data.message)

    await FetchDockerContainers()
    await FetchDockerInfo()

  } catch (err) {

    console.error('Docker container action error:', err)

    setContainerActionMessage(err.message)

  } finally {

    setContainerActionLoading(previous => {
      const updated = { ...previous }
      delete updated[containerId]
      return updated
    })

  }

}


  // Fetch Health Status of Registered Servers
  async function FetchAllServerHealth(serverList) {

    const healthResults = {}

    await Promise.all(

      serverList.map(async (server) => {

        try {

          const response = await fetch(
            `/api/servers/${server.id}/health/`
          )

          if (!response.ok) {
            throw new Error('Health check failed')
          }

          const data = await response.json()

          healthResults[server.id] = data

        } catch (err) {

          console.error(
            `Health check failed for server ${server.id}:`,
            err
          )

          healthResults[server.id] = {
            status: 'Unknown',
            host: server.host,
            port: server.port,
          }

        }

      })

    )

    setServerHealth(healthResults)

  }


  // Fetch Registered Servers
  async function FetchServers() {

    setServerLoading(true)
    setServerError('')

    try {

      const response = await fetch('/api/servers/')

      if (!response.ok) {
        throw new Error('Unable to fetch servers')
      }

      const data = await response.json()

      setServers(data)
      setServerHealth({})

      await FetchAllServerHealth(data)

    } catch (err) {

      console.error('Server API error:', err)

      setServerError(
        'Unable to load servers. Check Django backend.'
      )

    } finally {

      setServerLoading(false)

    }

  }


  // Automatically Refresh Metrics
  useEffect(() => {

    FetchMetrics()

    const interval = setInterval(FetchMetrics, 5000)

    return () => clearInterval(interval)

  }, [])


  // Fetch Data When Pages Open
  useEffect(() => {

    if (activePage === 'Servers') {
      FetchServers()
    }

    if (activePage === 'Monitoring') {
      FetchDockerInfo()
      FetchDockerContainers()
      FetchDockerImages()
    }

  }, [activePage])


  // Handle Form Input
  function HandleInput(event) {

    const { name, value } = event.target

    setFormData(previous => ({
      ...previous,
      [name]: value,
    }))

  }


  // Reset Form
  function ResetForm() {

    setFormData({
      name: '',
      host: '',
      port: 22,
      environment: 'Development',
    })

    setEditingServerId(null)
    setShowForm(false)

  }


  // Open Add Server Form
  function OpenAddForm() {

    setFormData({
      name: '',
      host: '',
      port: 22,
      environment: 'Development',
    })

    setEditingServerId(null)
    setServerError('')
    setShowForm(true)

  }


  // Open Edit Server Form
  function EditServer(server) {

    setFormData({
      name: server.name,
      host: server.host,
      port: server.port,
      environment: server.environment,
    })

    setEditingServerId(server.id)
    setServerError('')
    setShowForm(true)

  }


  // Add or Update Server
  async function SaveServer(event) {

    event.preventDefault()

    setServerError('')

    const isEditing = editingServerId !== null

    const url = isEditing
      ? `/api/servers/${editingServerId}/`
      : '/api/servers/'

    const method = isEditing ? 'PUT' : 'POST'

    try {

      const response = await fetch(url, {

        method,

        headers: {
          'Content-Type': 'application/json',
        },

        body: JSON.stringify({
          ...formData,
          port: Number(formData.port),
        }),

      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(JSON.stringify(data))
      }

      if (isEditing) {

        setServers(previous =>
          previous.map(server =>
            server.id === data.id ? data : server
          )
        )

        setServerHealth(previous => {
          const updated = { ...previous }
          delete updated[data.id]
          return updated
        })

        setSelectedServer(previous =>
          previous?.id === data.id ? data : previous
        )

      } else {

        setServers(previous => [data, ...previous])

        setServerHealth(previous => ({
          ...previous,
          [data.id]: {
            status: 'Unknown',
          },
        }))

      }

      ResetForm()

    } catch (err) {

      console.error('Server save error:', err)

      setServerError(
        isEditing
          ? 'Server update failed. Check the entered details.'
          : 'Server registration failed. Check the entered details.'
      )

    }

  }


  // Delete Server
  async function DeleteServer(id) {

    const confirmed = window.confirm(
      'Are you sure you want to delete this server?'
    )

    if (!confirmed) return

    try {

      const response = await fetch(`/api/servers/${id}/`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Delete request failed')
      }

      setServers(previous =>
        previous.filter(server => server.id !== id)
      )

      setServerHealth(previous => {
        const updated = { ...previous }
        delete updated[id]
        return updated
      })

      if (selectedServer?.id === id) {
        setSelectedServer(null)
      }

    } catch (err) {

      console.error('Delete server error:', err)

      setServerError('Unable to delete server.')

    }

  }


  // Format Uptime
  const formatUptime = (seconds) => {

    if (seconds === undefined) return '--'

    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)

    return `${days}d ${hours}h ${minutes}m`

  }


  // Statistics Card
  const StatCard = ({
    title,
    value,
    unit,
    icon: Icon,
    description,
    color,
  }) => (

    <div className="stat-card">

      <div className="stat-top">

        <div>
          <p className="stat-title">{title}</p>

          <h2>
            {value ?? '--'}
            <span>{unit}</span>
          </h2>
        </div>

        <div className={`stat-icon ${color}`}>
          <Icon size={21} />
        </div>

      </div>

      <div className="stat-bottom">
        <span className="stat-description">{description}</span>
      </div>

    </div>

  )
  return (

    <div className="dashboard">

      {/* Sidebar */}

      <aside className="sidebar">

        <div className="brand">

          <div className="brand-icon">
            <Activity size={24} />
          </div>

          <div>
            <h2>CloudOS</h2>
            <span>CONTROL PANEL</span>
          </div>

        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="navigation">

          {[
            { name: 'Overview', icon: LayoutDashboard },
            { name: 'Servers', icon: Server },
            { name: 'Applications', icon: Box },
            { name: 'Monitoring', icon: ChartNoAxesCombined },
            { name: 'Logs', icon: FileText },
          ].map((item) => {

            const Icon = item.icon

            return (

              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? 'active' : ''
                }`}
                onClick={() => setActivePage(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>

            )

          })}

        </nav>

        <div className="sidebar-bottom">

          <button
            className={`nav-item ${
              activePage === 'Settings' ? 'active' : ''
            }`}
            onClick={() => setActivePage('Settings')}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="profile">

            <div className="profile-avatar">M</div>

            <div>
              <h4>Administrator</h4>
              <span>CloudOS User</span>
            </div>

          </div>

        </div>

      </aside>


      {/* Main Content */}

      <main className="main-content">

        <header className="topbar">

          <div className="breadcrumb">
            <span>Workspace</span>
            <span>/</span>
            <strong>{activePage}</strong>
          </div>

          <div className="topbar-actions">

            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search..." />
            </div>

            <button className="icon-button">
              <Bell size={19} />
            </button>

            <div className="top-avatar">M</div>

          </div>

        </header>


        <section className="content">


          {/* SERVERS MANAGEMENT PAGE */}

          {activePage === 'Servers' ? (

            <>

              <div className="page-heading">

                <div>
                  <p className="eyebrow">CLOUD INFRASTRUCTURE</p>

                  <h1>Server Management</h1>

                  <p className="page-subtitle">
                    Register and manage your infrastructure servers.
                  </p>
                </div>

                <button
                  className="add-server-button"
                  onClick={OpenAddForm}
                >
                  <Plus size={17} />
                  Add Server
                </button>

              </div>


              {/* Server Summary */}

              <div className="server-summary">

                <div className="summary-icon">
                  <Server size={23} />
                </div>

                <div>
                  <h2>{servers.length}</h2>
                  <p>Registered Servers</p>
                </div>

              </div>


              {/* Error Message */}

              {serverError && (

                <div className="error-message">
                  {serverError}
                </div>

              )}


              {/* Add / Edit Server Form */}

              {showForm && (

                <div className="server-form-card">

                  <div className="form-heading">

                    <div>
                      <h2>
                        {editingServerId !== null
                          ? 'Edit Server'
                          : 'Register New Server'}
                      </h2>

                      <p>
                        {editingServerId !== null
                          ? 'Update the server information below.'
                          : 'Enter the server information below.'}
                      </p>
                    </div>

                    <button
                      className="close-form-button"
                      onClick={ResetForm}
                    >
                      <X size={20} />
                    </button>

                  </div>


                  <form onSubmit={SaveServer}>

                    <div className="form-grid">

                      <div className="form-group">

                        <label>Server Name</label>

                        <input
                          type="text"
                          name="name"
                          placeholder="Example: Ubuntu Server"
                          value={formData.name}
                          onChange={HandleInput}
                          required
                        />

                      </div>


                      <div className="form-group">

                        <label>IP Address / Hostname</label>

                        <input
                          type="text"
                          name="host"
                          placeholder="Example: 127.0.0.1"
                          value={formData.host}
                          onChange={HandleInput}
                          required
                        />

                      </div>


                      <div className="form-group">

                        <label>Port Number</label>

                        <input
                          type="number"
                          name="port"
                          min="1"
                          max="65535"
                          value={formData.port}
                          onChange={HandleInput}
                          required
                        />

                      </div>


                      <div className="form-group">

                        <label>Environment</label>

                        <select
                          name="environment"
                          value={formData.environment}
                          onChange={HandleInput}
                        >
                          <option value="Development">Development</option>
                          <option value="Staging">Staging</option>
                          <option value="Production">Production</option>
                        </select>

                      </div>

                    </div>


                    <div className="form-actions">

                      <button
                        type="button"
                        className="cancel-button"
                        onClick={ResetForm}
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        className="submit-server-button"
                      >
                        {editingServerId !== null
                          ? 'Update Server'
                          : 'Register Server'}
                      </button>

                    </div>

                  </form>

                </div>

              )}


              {/* Registered Servers Table */}

              <div className="servers-table-card">

                <div className="table-heading">

                  <div>
                    <h2>Registered Servers</h2>
                    <p>Server inventory stored in CloudOS.</p>
                  </div>

                  <button
                    className="table-refresh-button"
                    onClick={FetchServers}
                    disabled={serverLoading}
                  >
                    <RefreshCw size={15} />
                    Refresh
                  </button>

                </div>


                {serverLoading ? (

                  <div className="empty-state">
                    Loading servers...
                  </div>

                ) : servers.length === 0 ? (

                  <div className="empty-state">
                    <Server size={35} />

                    <h3>No Servers Registered</h3>

                    <p>Add your first server to CloudOS.</p>
                  </div>

                ) : (

                  <div className="table-wrapper">

                    <table className="servers-table">

                      <thead>
                        <tr>
                          <th>SERVER</th>
                          <th>HOST</th>
                          <th>PORT</th>
                          <th>ENVIRONMENT</th>
                          <th>STATUS</th>
                          <th>ACTIONS</th>
                        </tr>
                      </thead>

                      <tbody>

                        {servers.map(server => {

                          const status =
                            serverHealth[server.id]?.status || 'Unknown'

                          return (

                            <tr key={server.id}>

                              <td>
                                <div className="server-name-cell">
                                  <Server size={17} />
                                  <strong>{server.name}</strong>
                                </div>
                              </td>

                              <td>{server.host}</td>

                              <td>{server.port}</td>

                              <td>
                                <span className="environment-badge">
                                  {server.environment}
                                </span>
                              </td>

                              <td>

                                <span
                                  className={`health-badge ${status.toLowerCase()}`}
                                >

                                  {status === 'Online' ? (
                                    <CircleCheck size={13} />
                                  ) : status === 'Offline' ? (
                                    <CircleAlert size={13} />
                                  ) : (
                                    <Clock size={13} />
                                  )}

                                  {status}

                                </span>

                              </td>

                              <td>

                                <div className="server-actions">

                                  <button
                                    className="view-server-button"
                                    onClick={() => setSelectedServer(server)}
                                  >
                                    Details
                                  </button>

                                  <button
                                    className="view-server-button"
                                    onClick={() => EditServer(server)}
                                    title="Edit Server"
                                  >
                                    <Pencil size={14} />
                                    Edit
                                  </button>

                                  <button
                                    className="delete-server-button"
                                    onClick={() => DeleteServer(server.id)}
                                    title="Delete Server"
                                  >
                                    <Trash2 size={16} />
                                  </button>

                                </div>

                              </td>

                            </tr>

                          )

                        })}

                      </tbody>

                    </table>

                  </div>

                )}

              </div>


              {/* Server Details */}

              {selectedServer && (

                <div className="server-details-card">

                  <div className="form-heading">

                    <div>
                      <h2>Server Details</h2>
                      <p>Registered server information.</p>
                    </div>

                    <button
                      className="close-form-button"
                      onClick={() => setSelectedServer(null)}
                    >
                      <X size={20} />
                    </button>

                  </div>

                  <div className="details-grid">

                    <div>
                      <span>Server ID</span>
                      <strong>{selectedServer.id}</strong>
                    </div>

                    <div>
                      <span>Server Name</span>
                      <strong>{selectedServer.name}</strong>
                    </div>

                    <div>
                      <span>Host</span>
                      <strong>{selectedServer.host}</strong>
                    </div>

                    <div>
                      <span>Port</span>
                      <strong>{selectedServer.port}</strong>
                    </div>

                    <div>
                      <span>Environment</span>
                      <strong>{selectedServer.environment}</strong>
                    </div>

                    <div>
                      <span>Health Status</span>
                      <strong>
                        {serverHealth[selectedServer.id]?.status || 'Unknown'}
                      </strong>
                    </div>

                    <div>
                      <span>Last Health Check</span>
                      <strong>
                        {serverHealth[selectedServer.id]?.checked_at
                          ? new Date(
                              serverHealth[selectedServer.id].checked_at
                            ).toLocaleString()
                          : 'Not checked yet'}
                      </strong>
                    </div>

                    <div>
                      <span>Registered At</span>
                      <strong>
                        {new Date(
                          selectedServer.created_at
                        ).toLocaleString()}
                      </strong>
                    </div>

                  </div>

                </div>

              )}

            </>


          ) : activePage === 'Monitoring' ? (

            <>

              {/* Docker Monitoring Heading */}

              <div className="page-heading">

                <div>
                  <p className="eyebrow">CONTAINER INFRASTRUCTURE</p>

                  <h1>Docker Monitoring</h1>

                  <p className="page-subtitle">
                    Monitor Docker Engine and container statistics.
                  </p>
                </div>

                <button
                  className="refresh-button"
                  onClick={() => {
                    FetchDockerInfo()
                    FetchDockerContainers()
                    FetchDockerImages()
                  }}
                  disabled={dockerLoading || containersLoading || imagesLoading}
                >
                  <RefreshCw size={16} />
                  {dockerLoading || containersLoading || imagesLoading
  ? 'Refreshing...'
  : 'Refresh'}
                </button>

              </div>


              {dockerError && (
                <div className="error-message">
                  {dockerError}
                </div>
              )}


              {/* Docker Engine Status */}

              <div className="server-status-card">

                <div className="server-status-left">

                  <div className="server-icon">
                    <Box size={23} />
                  </div>

                  <div>
                    <h3>Docker Engine</h3>
                    <p>Local container environment</p>
                  </div>

                </div>

                <div className="server-status-right">

                  <span
                    className={`status-badge ${
                      dockerInfo?.status === 'Connected' ? '' : 'offline'
                    }`}
                  >

                    {dockerInfo?.status === 'Connected' ? (
                      <CircleCheck size={13} />
                    ) : (
                      <CircleAlert size={13} />
                    )}

                    {dockerInfo?.status || 'Unknown'}

                  </span>

                </div>

              </div>


              {/* Docker Overview */}

              <div className="section-heading">

                <div>
                  <h2>Docker Overview</h2>
                  <p>Container engine statistics</p>
                </div>

              </div>


              <div className="stats-grid">

                <StatCard
                  title="Docker Version"
                  value={dockerInfo ? dockerInfo.version : '--'}
                  unit=""
                  icon={Box}
                  description="Installed Docker Engine"
                  color="purple"
                />

                <StatCard
                  title="Total Containers"
                  value={dockerInfo ? dockerInfo.total_containers : '--'}
                  unit=""
                  icon={Server}
                  description="All containers"
                  color="blue"
                />

                <StatCard
                  title="Running Containers"
                  value={dockerInfo ? dockerInfo.running_containers : '--'}
                  unit=""
                  icon={Activity}
                  description="Currently running"
                  color="green"
                />

                <StatCard
                  title="Docker Images"
                  value={dockerInfo ? dockerInfo.images : '--'}
                  unit=""
                  icon={HardDrive}
                  description="Available images"
                  color="orange"
                />

              </div>


              {/* Docker Containers */}

              <div className="section-heading">

                <div>
                  <h2>Docker Containers</h2>
                  <p>Monitor all available Docker containers.</p>
                </div>

                <button
                  className="refresh-button"
                  onClick={FetchDockerContainers}
                  disabled={containersLoading}
                >
                  <RefreshCw size={16} />
                  {containersLoading ? 'Refreshing...' : 'Refresh'}
                </button>

              </div>


              {containersError && (
                <div className="error-message">
                  {containersError}
                </div>
              )}
              {containerActionMessage && (
  <div className="container-action-message">
    {containerActionMessage}
  </div>
)}


              <div className="containers-table-wrapper">

                {containersLoading ? (

                  <p>Loading containers...</p>

                ) : dockerContainers.length === 0 ? (

                  <p>No Docker containers found.</p>

                ) : (

                  <table className="containers-table">

                    <thead>
                      <tr>
                        <th>Container ID</th>
                        <th>Name</th>
                        <th>Image</th>
                        <th>Status</th>
                        <th>Created</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>

                      {dockerContainers.map((container) => (

                        <tr key={container.id}>

                          <td>{container.id}</td>

                          <td>{container.name}</td>

                          <td>{container.image}</td>

                          <td>
                            <span
                              className={`container-status ${container.status}`}
                            >
                              {container.status}
                            </span>
                          </td>

                          <td>
                            {container.created
                              ? new Date(
                                  container.created
                                ).toLocaleString()
                              : 'Unknown'}
                          </td>
                          <td>
  <div className="container-actions">
    <button
  className="container-action-button details"
  onClick={() => FetchContainerDetails(container.id)}
>
  Details
</button>

<button
  className="container-action-button logs"
  onClick={() => FetchContainerLogs(container.id)}
>
  Logs
</button>

    {String(container.status).toLowerCase() === 'running' ? (
      
      <button
        className="container-action-button stop"
        onClick={() => HandleContainerAction(container.id, 'stop')}
        disabled={Boolean(containerActionLoading[container.id])}
      >
        Stop
      </button>
    ) : (
      <button
        className="container-action-button start"
        onClick={() => HandleContainerAction(container.id, 'start')}
        disabled={Boolean(containerActionLoading[container.id])}
      >
        Start
      </button>
    )}

    <button
      className="container-action-button restart"
      onClick={() => HandleContainerAction(container.id, 'restart')}
      disabled={Boolean(containerActionLoading[container.id])}
    >
      Restart
    </button>

    <button
      className="container-action-button remove"
      onClick={() => HandleContainerAction(container.id, 'remove')}
      disabled={
        Boolean(containerActionLoading[container.id]) ||
        String(container.status).toLowerCase() === 'running'
      }
    >
      Remove
    </button>

  </div>

  {containerActionLoading[container.id] && (
    <small>{containerActionLoading[container.id]}...</small>
  )}
</td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                )}

              </div>
              {/* Docker Images Management */}

<div className="section-heading">

  <div>
    <h2>Docker Images</h2>
    <p>View all locally available Docker images.</p>
  </div>

  <button
    className="refresh-button"
    onClick={FetchDockerImages}
    disabled={imagesLoading}
  >
    <RefreshCw size={16} />
    {imagesLoading ? 'Refreshing...' : 'Refresh'}
  </button>

</div>


{/* Image Error Message */}

{imagesError && (
  <div className="error-message">
    {imagesError}
  </div>
)}


{/* Docker Images Table */}

<div className="containers-table-wrapper">

  {imagesLoading ? (

    <p>Loading Docker images...</p>

  ) : dockerImages.length === 0 ? (

    <p>No Docker images found.</p>

  ) : (

    <table className="containers-table">

      <thead>
        <tr>
          <th>IMAGE ID</th>
          <th>TAGS</th>
          <th>SIZE</th>
          <th>CREATED</th>
          <th>ACTIONS</th>
        </tr>
      </thead>

      <tbody>

        {dockerImages.map((image) => (

          <tr key={image.id}>

            <td>{image.id}</td>

            <td>
              {image.tags.length > 0
                ? image.tags.join(', ')
                : 'None'}
            </td>

            <td>
              {(image.size / (1024 * 1024)).toFixed(2)} MB
            </td>

            <td>
              {image.created
                ? new Date(image.created).toLocaleString()
                : 'Unknown'}
            </td>

            <td>

              <button
                className="container-action-button details"
                onClick={() => FetchDockerImageDetails(image.id)}
              >
                Details
              </button>

            </td>

          </tr>

        ))}

      </tbody>

    </table>

  )}

</div>
{/* Docker Image Details Viewer */}

{selectedImage && (

  <div className="container-viewer-overlay">

    <div className="container-viewer-card">

      {/* Modal Header */}

      <div className="form-heading">

        <div>
          <h2>Docker Image Details</h2>
          <p>Image ID: {selectedImage}</p>
        </div>

        <button
          className="close-form-button"
          onClick={() => {
            setSelectedImage(null)
            setImageDetails(null)
            setImageDetailsError('')
          }}
        >
          <X size={20} />
        </button>

      </div>


      {/* Loading */}

      {imageDetailsLoading && (
        <p>Loading image details...</p>
      )}


      {/* Error */}

      {imageDetailsError && (
        <div className="error-message">
          {imageDetailsError}
        </div>
      )}


      {/* Image Information */}

      {imageDetails && (

        <>

          <div className="details-grid">

            <div>
              <span>Image ID</span>
              <strong>{imageDetails.id}</strong>
            </div>

            <div>
              <span>Image Tags</span>
              <strong>
                {imageDetails.tags?.join(', ') || 'None'}
              </strong>
            </div>

            <div>
              <span>Operating System</span>
              <strong>{imageDetails.os || '--'}</strong>
            </div>

            <div>
              <span>Architecture</span>
              <strong>{imageDetails.architecture || '--'}</strong>
            </div>

            <div>
              <span>Image Size</span>
              <strong>
                {imageDetails.size
                  ? `${(imageDetails.size / (1024 * 1024)).toFixed(2)} MB`
                  : '--'}
              </strong>
            </div>

            <div>
              <span>Created</span>
              <strong>
                {imageDetails.created
                  ? new Date(imageDetails.created).toLocaleString()
                  : '--'}
              </strong>
            </div>

            <div>
              <span>Working Directory</span>
              <strong>
                {imageDetails.config?.WorkingDir || '/'}
              </strong>
            </div>

            <div>
              <span>Default Command</span>
              <strong>
                {imageDetails.config?.Cmd?.join(' ') || '--'}
              </strong>
            </div>

          </div>


          {/* Environment Variables */}

          <h3 className="image-config-heading">
            Environment Variables
          </h3>

          <pre className="container-logs-output">
            {imageDetails.config?.Env?.join('\n') ||
              'No environment variables available.'}
          </pre>

        </>

      )}

    </div>

  </div>

)}
         {/* Container Details & Logs Viewer */}
{selectedContainer && (
  <div className="container-viewer-overlay">

    <div className="container-viewer-card">

      <div className="form-heading">
        <div>
          <h2>Container Information</h2>
          <p>Container ID: {selectedContainer}</p>
        </div>

        <button
          className="close-form-button"
          onClick={CloseContainerViewer}
        >
          <X size={20} />
        </button>
      </div>

      {/* Container Details */}
      {containerDetailsLoading && (
        <p>Loading container details...</p>
      )}

      {containerDetailsError && (
        <div className="error-message">
          {containerDetailsError}
        </div>
      )}

      {containerDetails && (
        <div className="details-grid">

          <div>
            <span>Container ID</span>
            <strong>{containerDetails.id}</strong>
          </div>

          <div>
            <span>Name</span>
            <strong>{containerDetails.name}</strong>
          </div>

          <div>
            <span>Image</span>
            <strong>{containerDetails.image}</strong>
          </div>

          <div>
            <span>Status</span>
            <strong>{containerDetails.container_status}</strong>
          </div>

          <div>
            <span>Created</span>
            <strong>
              {containerDetails.created
                ? new Date(containerDetails.created).toLocaleString()
                : '--'}
            </strong>
          </div>

          <div>
            <span>Ports</span>
            <strong>
              {JSON.stringify(containerDetails.ports)}
            </strong>
          </div>

          <div>
            <span>Restart Policy</span>
            <strong>
              {containerDetails.restart_policy?.Name || '--'}
            </strong>
          </div>

          <div>
            <span>Command</span>
            <strong>
              {containerDetails.command?.join(' ') || '--'}
            </strong>
          </div>

        </div>
      )}

      {/* Container Logs */}
      {containerLogsLoading && (
        <p>Loading container logs...</p>
      )}

      {containerLogsError && (
        <div className="error-message">
          {containerLogsError}
        </div>
      )}

      {containerLogs !== '' && (
        <>
          <h3>Container Logs</h3>
          <pre className="container-logs-output">
            {containerLogs}
          </pre>
        </>
      )}

    </div>
  </div>
)}

            </>


          ) : activePage === 'Overview' ? (

            <>

              {/* Overview Heading */}

              <div className="page-heading">

                <div>
                  <p className="eyebrow">CLOUD INFRASTRUCTURE</p>

                  <h1>Overview</h1>

                  <p className="page-subtitle">
                    Monitor and manage your infrastructure from one place.
                  </p>
                </div>

                <button
                  className="refresh-button"
                  onClick={FetchMetrics}
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>

              </div>


              {/* Server Status */}

              <div className="server-status-card">

                <div className="server-status-left">

                  <div className="server-icon">
                    <Server size={23} />
                  </div>

                  <div>
                    <h3>Ubuntu Server</h3>
                    <p>Local development environment</p>
                  </div>

                </div>

                <div className="server-status-right">

                  <span
                    className={`status-badge ${error ? 'offline' : ''}`}
                  >

                    {error ? (
                      <CircleAlert size={13} />
                    ) : (
                      <CircleCheck size={13} />
                    )}

                    {loading
                      ? 'Connecting...'
                      : error
                        ? 'Disconnected'
                        : 'Connected'}

                  </span>

                  <span className="server-address">
                    127.0.0.1:8000
                  </span>

                </div>

              </div>


              {/* Statistics */}

              <div className="section-heading">

                <div>
                  <h2>Server Overview</h2>
                  <p>Current resource utilization</p>
                </div>

                <span className="live-indicator">
                  <span></span>
                  LIVE MONITORING
                </span>

              </div>


              <div className="stats-grid">

                <StatCard
                  title="CPU Usage"
                  value={metrics ? metrics.cpu_usage : '--'}
                  unit="%"
                  icon={Cpu}
                  description="Processor utilization"
                  color="purple"
                />

                <StatCard
                  title="Memory Usage"
                  value={metrics ? metrics.memory.usage_percent : '--'}
                  unit="%"
                  icon={Activity}
                  description={
                    metrics
                      ? `${metrics.memory.used_gb} GB / ${metrics.memory.total_gb} GB`
                      : 'Waiting for data'
                  }
                  color="blue"
                />

                <StatCard
                  title="Disk Usage"
                  value={metrics ? metrics.disk.usage_percent : '--'}
                  unit="%"
                  icon={HardDrive}
                  description={
                    metrics
                      ? `${metrics.disk.free_gb} GB free`
                      : 'Waiting for data'
                  }
                  color="orange"
                />

                <StatCard
                  title="System Uptime"
                  value={
                    metrics
                      ? formatUptime(metrics.uptime.uptime_seconds)
                      : '--'
                  }
                  unit=""
                  icon={Clock}
                  description="Server running time"
                  color="green"
                />

              </div>


              {/* Charts */}

              <div className="charts-grid">

                {/* CPU Chart */}

                <div className="chart-card">

                  <div className="chart-header">

                    <div>
                      <h3>CPU Performance</h3>
                      <p>Recent processor utilization</p>
                    </div>

                    <div className="chart-value purple-text">
                      {metrics ? `${metrics.cpu_usage}%` : '--'}
                    </div>

                  </div>

                  <div className="chart-container">

                    <ResponsiveContainer width="100%" height="100%">

                      <AreaChart data={history}>

                        <defs>
                          <linearGradient
                            id="cpuGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#9875ff"
                              stopOpacity={0.35}
                            />

                            <stop
                              offset="100%"
                              stopColor="#9875ff"
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>

                        <CartesianGrid
                          stroke="#252a3a"
                          strokeDasharray="4 4"
                        />

                        <XAxis
                          dataKey="time"
                          stroke="#85899b"
                          tick={{ fontSize: 10 }}
                          minTickGap={25}
                        />

                        <YAxis
                          domain={[0, 100]}
                          stroke="#85899b"
                          tick={{ fontSize: 11 }}
                        />

                        <Tooltip />

                        <Area
                          type="monotone"
                          dataKey="cpu"
                          stroke="#9875ff"
                          strokeWidth={2}
                          fill="url(#cpuGradient)"
                          isAnimationActive={false}
                        />

                      </AreaChart>

                    </ResponsiveContainer>

                  </div>

                </div>


                {/* Memory Chart */}

                <div className="chart-card">

                  <div className="chart-header">

                    <div>
                      <h3>Memory Performance</h3>
                      <p>Recent RAM utilization</p>
                    </div>

                    <div className="chart-value blue-text">
                      {metrics ? `${metrics.memory.usage_percent}%` : '--'}
                    </div>

                  </div>

                  <div className="chart-container">

                    <ResponsiveContainer width="100%" height="100%">

                      <AreaChart data={history}>

                        <defs>
                          <linearGradient
                            id="ramGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#4b9eff"
                              stopOpacity={0.35}
                            />

                            <stop
                              offset="100%"
                              stopColor="#4b9eff"
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>

                        <CartesianGrid
                          stroke="#252a3a"
                          strokeDasharray="4 4"
                        />

                        <XAxis
                          dataKey="time"
                          stroke="#85899b"
                          tick={{ fontSize: 10 }}
                          minTickGap={25}
                        />

                        <YAxis
                          domain={[0, 100]}
                          stroke="#85899b"
                          tick={{ fontSize: 11 }}
                        />

                        <Tooltip />

                        <Area
                          type="monotone"
                          dataKey="ram"
                          stroke="#4b9eff"
                          strokeWidth={2}
                          fill="url(#ramGradient)"
                          isAnimationActive={false}
                        />

                      </AreaChart>

                    </ResponsiveContainer>

                  </div>

                </div>

              </div>


              {/* Storage and Network */}

              <div className="bottom-grid">

                {/* Storage Information */}

                <div className="info-card">

                  <div className="info-heading">
                    <HardDrive size={19} />
                    <h3>Storage Information</h3>
                  </div>

                  <div className="storage-details">

                    <div className="storage-numbers">

                      <strong>
                        {metrics ? `${metrics.disk.used_gb} GB` : '--'}
                      </strong>

                      <span>
                        of {metrics ? `${metrics.disk.total_gb} GB` : '--'}
                      </span>

                    </div>

                    <div className="progress-bar">

                      <div
                        className="progress-fill"
                        style={{
                          width: `${
                            metrics ? metrics.disk.usage_percent : 0
                          }%`,
                        }}
                      ></div>

                    </div>

                    <p>
                      {metrics
                        ? `${metrics.disk.free_gb} GB available`
                        : 'Waiting for server data'}
                    </p>

                  </div>

                </div>


                {/* Network Statistics */}

                <div className="info-card">

                  <div className="info-heading">
                    <Wifi size={19} />
                    <h3>Network Statistics</h3>
                  </div>

                  <div className="network-details">

                    <div className="network-row">

                      <div className="network-label">
                        <ArrowUpRight size={17} />
                        <span>Data Sent</span>
                      </div>

                      <strong>
                        {metrics ? `${metrics.network.sent_mb} MB` : '--'}
                      </strong>

                    </div>

                    <div className="network-row">

                      <div className="network-label">
                        <ArrowDownRight size={17} />
                        <span>Data Received</span>
                      </div>

                      <strong>
                        {metrics ? `${metrics.network.received_mb} MB` : '--'}
                      </strong>

                    </div>

                  </div>

                </div>

              </div>

            </>


          ) : (

            /* Future Modules */

            <div className="placeholder-page">

              <h2>{activePage}</h2>

              <p>
                This CloudOS module is planned for a future development stage.
              </p>

            </div>

          )}


          {/* Footer */}

          <footer className="footer">
            <span>CloudOS © 2026</span>
            <span>Developer Infrastructure Platform</span>
          </footer>

        </section>

      </main>

    </div>

  )

}

export default App