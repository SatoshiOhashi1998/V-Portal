import axios from 'axios'

const api = axios.create({
  baseURL: '/',
  headers: { Accept: 'application/json' },
})

function getPayloadData(payload) {
  return Array.isArray(payload) ? payload : payload?.data ?? []
}

export async function fetchVtubers() {
  const response = await api.get('/api/vtubers')
  return getPayloadData(response.data)
}

export async function fetchVtuberYoutubeVideos(vtuberId, { refresh = false } = {}) {
  const response = await api.get(
    `/api/vtubers/${encodeURIComponent(vtuberId)}/youtube/videos`,
    { params: refresh ? { refresh: 1 } : undefined },
  )
  return getPayloadData(response.data)
}

export async function fetchAllVtuberYoutubeVideos({ refresh = false } = {}) {
  const response = await api.get('/api/vtubers/youtube/videos', {
    params: refresh ? { refresh: 1 } : undefined,
  })
  const payload = getPayloadData(response.data)
  return {
    videos: Array.isArray(payload?.videos) ? payload.videos : [],
    errors: Array.isArray(payload?.errors) ? payload.errors : [],
  }
}

export function getApiErrorMessage(error) {
  if (error.response?.data?.error) return error.response.data.error
  if (error.code === 'ERR_NETWORK') {
    return 'Flaskサーバーに接続できません。localhost:5000で起動しているか確認してください。'
  }
  return error.message || 'データの取得に失敗しました。'
}

export async function fetchTwitchChannels() {
  const response = await api.get('/api/twitch/channels')
  return getPayloadData(response.data)
}

export async function addTwitchChannel(channelUrl) {
  const response = await api.post('/api/twitch/channels', { channel_url: channelUrl })
  return getPayloadData(response.data)
}

export async function setTwitchChannelSettings(userId, settings) {
  const response = await api.put(`/api/twitch/channels/${encodeURIComponent(userId)}`, settings)
  return getPayloadData(response.data)
}

export async function deleteTwitchChannel(userId) {
  const response = await api.delete(`/api/twitch/channels/${encodeURIComponent(userId)}`)
  return getPayloadData(response.data)
}

export async function fetchTwitchMonitorStatus() {
  const response = await api.get('/api/twitch/monitor/status')
  return getPayloadData(response.data)
}

export async function setTwitchMonitorEnabled(enabled) {
  const response = await api.post(`/api/twitch/monitor/${enabled ? 'start' : 'stop'}`)
  return getPayloadData(response.data)
}

export async function fetchYoutubeMonitorChannels() {
  const response = await api.get('/api/youtube/monitor/channels')
  return getPayloadData(response.data)
}

export async function addYoutubeMonitorChannel(channelUrl) {
  const response = await api.post('/api/youtube/monitor/channels', { channel_url: channelUrl })
  return getPayloadData(response.data)
}

export async function setYoutubeChannelSettings(channelId, settings) {
  const response = await api.put(
    `/api/youtube/monitor/channels/${encodeURIComponent(channelId)}`,
    settings,
  )
  return getPayloadData(response.data)
}

export async function deleteYoutubeMonitorChannel(channelId) {
  const response = await api.delete(
    `/api/youtube/monitor/channels/${encodeURIComponent(channelId)}`,
  )
  return getPayloadData(response.data)
}

export async function fetchYoutubeMonitorStatus() {
  const response = await api.get('/api/youtube/monitor/status')
  return getPayloadData(response.data)
}

export async function setYoutubeMonitorEnabled(enabled) {
  const response = await api.post(
    `/api/youtube/monitor/${enabled ? 'start' : 'stop'}`,
  )
  return getPayloadData(response.data)
}
