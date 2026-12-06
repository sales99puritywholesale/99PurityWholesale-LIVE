// Pure module (no server imports): safe, user-facing copy for the self-service application result codes. Never echoes database messages.
export const APPLICATION_MESSAGES: Readonly<Record<string, string>> = {
  already_pending: 'You already have an application waiting for review.',
  too_many_applications: 'This account has reached its limit of applications. Please contact support.',
  email_not_confirmed: 'Confirm your e-mail address first (check your inbox for the confirmation link), then try again.',
  attestation_required: 'You must accept the research-use declaration to apply.',
  already_in_organization: 'Your account already belongs to an organization.',
};
