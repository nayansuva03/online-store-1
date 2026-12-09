export const toSafeUser = (u) => ({
  id: u._id,
  firstName: u.firstName,
  lastName: u.lastName,
  email: u.email,
  phoneNo: u.phoneNo,
  role: u.role,
  isVerified: u.isVerified,
  authProviders: u.authProviders,
  hasPassword: u.authProviders.includes("local"),
  hasGoogle: u.authProviders.includes("google"),
  profilePicPublicId: u.profilePicPublicId,
  profilePicUrl: u.profilePicUrl,
});
