// Public Sauce Demo test accounts only. Keep private application credentials in .env or GitHub secrets.
export const sauceDemoUsers = {
  standard: {
    username: 'standard_user',
    password: 'secret_sauce',
  },
  lockedOut: {
    username: 'locked_out_user',
    password: 'secret_sauce',
  },
  problem: {
    username: 'problem_user',
    password: 'secret_sauce',
  },
} as const;

export const invalidLoginData = {
  username: 'invalid_user',
  password: 'invalid_password',
} as const;
