import { DEMO_USER } from './authSlice';

const USERS_KEY = 'kerv_demo_users';

const DEFAULT_USERS = [
  {
    ...DEMO_USER,
    password: 'demo-only',
  },
];

const loadUsers = () => {
  const storedUsers = JSON.parse(localStorage.getItem(USERS_KEY) || 'null');
  if (storedUsers && storedUsers.length > 0) {
    return storedUsers;
  }

  localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
  return DEFAULT_USERS;
};

const saveUsers = (users) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const updateUserProfile = async ({ currentEmail, name, email, organization, access }) => {
  const normalizedCurrentEmail = currentEmail.trim().toLowerCase();
  const normalizedEmail = email.trim().toLowerCase();
  const users = loadUsers();

  const emailTaken = users.find(
    (user) => user.email.toLowerCase() === normalizedEmail && user.email.toLowerCase() !== normalizedCurrentEmail
  );

  if (emailTaken) {
    throw new Error('That email is already being used by another demo profile.');
  }

  const updatedUser = {
    name: name.trim(),
    email: normalizedEmail,
    role: 'user',
    organization: organization || DEMO_USER.organization,
    access: access || DEMO_USER.access,
    emailVerified: true,
  };

  const nextUsers = users.map((user) =>
    user.email.toLowerCase() === normalizedCurrentEmail
      ? {
          ...user,
          ...updatedUser,
        }
      : user
  );

  saveUsers(nextUsers);
  localStorage.setItem('kerv_auth_user', JSON.stringify(updatedUser));
  return updatedUser;
};

export const resendVerificationEmail = async (email) => ({
  message: `Email verification is not required for the CloudFront-protected demo. ${email} is already treated as approved access.`,
  verificationLink: '',
  emailSent: false,
  smtpConfigured: false,
});
