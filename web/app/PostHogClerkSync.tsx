'use client'
import posthog from 'posthog-js'
import { useUser } from '@clerk/nextjs'
import { useEffect } from 'react'

export default function PostHogClerkSync() {
  const { isLoaded, user } = useUser()

  useEffect(() => {
    if (isLoaded) {
      if (user) {
        posthog.identify(user.id, {
            email: user.emailAddresses[0]?.emailAddress,
            name: user.fullName,
        })

      } else if (posthog.get_property('$user_state') === 'identified') {
        // Signed out after being identified. Resetting on every signed-out page load
        // would count each load as a new person.
        posthog.reset()
      }
    }
  }, [isLoaded, user])

  return null
}
