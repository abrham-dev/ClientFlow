'use client'

import { useEffect, useState, type ChangeEvent, type SyntheticEvent } from 'react'
import { useRouter } from 'next/navigation'

type User = {
  id: number
  username: string
  email: string | null
}

type ApiError = {
  message?: string
}

type UpdatedProfile = {
  username: string
  email: string | null
  currentPassword?: string
  password?: string
}

const API_URL = process.env.NEXT_PUBLIC_API_URL

function Profile() {
  const router = useRouter()

  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  // Danger Zone state (isolated from profile form state)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    async function fetchProfile() {
      try {
        const token = localStorage.getItem('token')

        if (!token) {
          setError('You are not logged in.')
          return
        }

        const response = await fetch(`${API_URL}/api/users/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const data = (await response.json()) as User & ApiError

        if (!response.ok) {
          if (response.status === 401) {
            localStorage.removeItem('token')
            router.replace('/login')
            return
          }

          setError(data.message || 'Failed to load profile.')
          return
        }

        setUsername(data.username || '')
        setEmail(data.email || '')
      } catch {
        setError('Could not connect to the server.')
      } finally {
        setIsLoading(false)
      }
    }

    void fetchProfile()
  }, [router])

  async function handleSaveProfile(
    event: SyntheticEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    setError('')
    setMessage('')
    setIsSaving(true)

    try {
      const token = localStorage.getItem('token')

      if (!token) {
        setError('You are not logged in.')
        return
      }

      const updatedData: UpdatedProfile = {
        username: username.trim(),
        email: email.trim() || null,
      }

      if (password) {
        updatedData.currentPassword = currentPassword
        updatedData.password = password
      }

      const response = await fetch(`${API_URL}/api/users/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatedData),
      })

      const data = (await response.json()) as User & ApiError

      if (!response.ok) {
        setError(data.message || 'Failed to update profile.')
        return
      }

      setUsername(data.username || '')
      setEmail(data.email || '')
      setCurrentPassword('')
      setPassword('')
      setMessage('Profile updated successfully.')
    } catch {
      setError("We couldn't connect right now. Please check your internet connection and try again.")
    } finally {
      setIsSaving(false)
    }
  }

  function handleOpenDelete() {
    setDeleteError('')
    setDeletePassword('')
    setIsDeleteOpen(true)
  }

  function handleCancelDelete() {
    if (isDeleting) return
    setIsDeleteOpen(false)
    setDeletePassword('')
    setDeleteError('')
  }

  async function handleDeleteAccount(
    event: SyntheticEvent<HTMLFormElement>
  ) {
    event.preventDefault()
    if (isDeleting) return

    setDeleteError('')

    if (!deletePassword) {
      setDeleteError('Please enter your current password to delete your account.')
      return
    }

    const token = localStorage.getItem('token')
    if (!token) {
      setDeleteError('Your session was not found. Please log in again.')
      return
    }

    setIsDeleting(true)

    try {
      const response = await fetch(`${API_URL}/api/users/me`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password: deletePassword }),
      })

      //It safely tries to read JSON from the server response and falls
      // back to {} instead of crashing if the response isn't valid JSON or is empty.
      let data: ApiError = {}
      try {
        data = (await response.json()) as ApiError
      } catch {
        data = {}
      }

      if (!response.ok) {
        setDeleteError(data.message || 'Failed to delete account.')
        setIsDeleting(false)
        return
      }

      localStorage.removeItem('token')
      router.replace('/login')
    } catch {
      setDeleteError("We couldn't connect right now. Please check your internet connection and try again.")
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return <p>Loading profile...</p>
  }

  if (error) {
    return <p className="text-red-600">{error}</p>
  }

  return (
    <section>

      <div className="text-center sm:text-left">
      <h1 className="text-3xl font-bold text-gray-900">
        Profile
      </h1>

      <p className="mt-2 text-gray-600">
        Manage your account information.
      </p>
      </div>

      <form
        onSubmit={handleSaveProfile}
        className="mt-8 max-w-2xl space-y-6 rounded-xl border border-gray-200 bg-white p-6"
      >
        <h2 className="text-lg font-semibold text-gray-900">
          Account Information
        </h2>

        <div>
          <label
            htmlFor="username"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Username
          </label>

          <input
            id="username"
            type="text"
            value={username}
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              setUsername(event.target.value)
            }
            required
            minLength={3}
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Email (optional)
          </label>

          <input
            id="email"
            type="email"
            value={email}
            onChange={(event: ChangeEvent<HTMLInputElement>) =>
              setEmail(event.target.value)
            }
            className="w-full rounded-lg border border-gray-300 px-4 py-2"
          />
        </div>

        <div className="border-t border-gray-200 pt-6">
          <h3 className="text-base font-semibold text-gray-900">
            Change Password
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Leave both password fields empty if you do not want to change your password.
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="currentPassword"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Current Password
              </label>

              <input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setCurrentPassword(event.target.value)
                }
                autoComplete="current-password"
                className="w-full rounded-lg border border-gray-300 px-4 py-2"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                New Password
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setPassword(event.target.value)
                }
                minLength={6}
                autoComplete="new-password"
                className="w-full rounded-lg border border-gray-300 px-4 py-2"
              />
            </div>
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        {message && (
          <p className="text-sm text-green-700" role="status">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      {/* Danger Zone: separate container & form below Account Information */}
      <div className="mt-8 max-w-2xl rounded-xl border border-red-200 bg-red-50/50 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-red-700">
              Danger Zone
            </h2>
            <p className="mt-1 text-sm text-red-900/80">
              Permanently delete your account and all associated data. This cannot be undone.
            </p>
          </div>

          {!isDeleteOpen && (
            <button
              type="button"
              onClick={handleOpenDelete}
              className="shrink-0 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              Delete Account
            </button>
          )}
        </div>

        {isDeleteOpen && (
          <form onSubmit={handleDeleteAccount} className="mt-5 border-t border-red-200 pt-5 space-y-4">
            <div>
              <label
                htmlFor="deletePassword"
                className="mb-2 block text-sm font-medium text-red-950"
              >
                Enter your password to confirm deletion
              </label>

              <input
                id="deletePassword"
                type="password"
                value={deletePassword}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setDeletePassword(event.target.value)
                }
                disabled={isDeleting}
                autoComplete="current-password"
                className="w-full rounded-lg border border-red-300 bg-white px-4 py-2"
              />
            </div>

            {deleteError && (
              <p className="text-sm text-red-600" role="alert">
                {deleteError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={isDeleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Confirm Delete'}
              </button>

              <button
                type="button"
                onClick={handleCancelDelete}
                disabled={isDeleting}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}

export default Profile
