import axios from 'axios'

const api = axios.create({
  baseURL: '/',
  headers: { Accept: 'application/json' },
})

export async function fetchVtubers() {
  const response = await api.get('/api/vtubers')
  const payload = response.data
  return Array.isArray(payload) ? payload : payload?.data ?? []
}

export async function fetchVtuberYoutubeVideos(vtuberId) {
  const response = await api.get(`/api/vtubers/${encodeURIComponent(vtuberId)}/youtube/videos`)
  const payload = response.data
  return Array.isArray(payload) ? payload : payload?.data ?? []
}

export function getApiErrorMessage(error) {
  if (error.response?.data?.error) return error.response.data.error
  if (error.code === 'ERR_NETWORK') {
    return 'Flaskサーバーに接続できません。localhost:5000で起動しているか確認してください。'
  }
  return error.message || 'データの取得に失敗しました。'
}
