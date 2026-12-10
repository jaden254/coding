const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || data.error || `Request failed: ${response.status}`)
  }
  return data
}

// Authentication
export function registerUser(details) {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(details)
  })
}

export function loginUser(credentials) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  })
}

export function getCurrentUser() {
  return request('/auth/me')
}

export function logoutUser() {
  return request('/auth/logout', { method: 'POST' })
}

export function submitServiceSubmission(submission) {
  return request('/service-submissions', {
    method: 'POST',
    body: JSON.stringify(submission)
  })
}

export function getMyServiceSubmissions() {
  return request('/service-submissions/mine')
}

export function requestPasswordReset(email) {
  return request('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email })
  })
}

export function resetPassword(token, password) {
  return request('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, password })
  })
}

// Citizen reports
export function getReports() {
  return request('/reports')
}

export function getPartners(category) {
  const query = category ? `?category=${encodeURIComponent(category)}` : ''
  return request(`/partners${query}`)
}

export function getLiveResourceData() {
  return request('/live/resources')
}

export function getLiveOpportunities() {
  return request('/live/opportunities')
}

export function getCommunityOverview() {
  return request('/community/overview')
}

export function confirmCommunityReport(reportId) {
  return request(`/community/reports/${encodeURIComponent(reportId)}/confirm`, {
    method: 'POST'
  })
}

export function updateNotificationPreference(preference) {
  return request('/community/notifications', {
    method: 'POST',
    body: JSON.stringify({ preference })
  })
}

export function getPartnerSubmissions() {
  return request('/community/partner/submissions')
}

export function updatePartnerSubmissionStatus(submissionId, status, note) {
  return request(`/community/partner/submissions/${encodeURIComponent(submissionId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, note })
  })
}

export function getMyReports() {
  return request('/reports/mine')
}

export function submitReport(reportData) {
  return request('/reports', {
    method: 'POST',
    body: JSON.stringify(reportData)
  })
}

// Moderator and administrator reports
export function getAdminReports() {
  return request('/admin/reports')
}

export function getAdminServiceSubmissions() {
  return request('/admin/service-submissions')
}

export function updateServiceSubmissionStatus(submissionId, status) {
  return request(`/admin/service-submissions/${encodeURIComponent(submissionId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  })
}

export function updateReportStatus(reportId, status) {
  return request(`/admin/reports/${encodeURIComponent(reportId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  })
}

// Administrator user management
export function getAdminUsers() {
  return request('/admin/users')
}

export function updateUserRole(userId, role) {
  return request(`/admin/users/${encodeURIComponent(userId)}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role })
  })
}
