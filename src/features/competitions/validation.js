const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+()\d\s.-]+$/;

function required(value, label) {
  return value.trim() ? '' : `${label} is required.`;
}

function validEmail(value, label = 'Email') {
  if (!value.trim()) return `${label} is required.`;
  return EMAIL_PATTERN.test(value.trim()) ? '' : `Enter a valid ${label.toLowerCase()} address.`;
}

function validPhone(value, label = 'Contact number') {
  const digits = value.replace(/\D/g, '');
  if (!value.trim()) return `${label} is required.`;
  if (!PHONE_PATTERN.test(value) || digits.length < 7 || digits.length > 15) {
    return `Enter a valid ${label.toLowerCase()}.`;
  }
  return '';
}

export function validateIndividualRegistration(form) {
  return {
    firstName: required(form.firstName, 'First name'),
    lastName: required(form.lastName, 'Last name'),
    email: validEmail(form.email),
    contactNumber: validPhone(form.contactNumber),
    competition: required(form.competition, 'Competition name'),
    institution: required(form.institution, 'Institution or school'),
  };
}

export function validateTeamRegistration(form) {
  const memberErrors = {};
  form.members.forEach((member) => {
    memberErrors[member.id] = {
      firstName: required(member.firstName, 'First name'),
      lastName: required(member.lastName, 'Last name'),
      email: validEmail(member.email),
      contactNumber: member.contactNumber.trim() ? validPhone(member.contactNumber) : '',
    };
  });

  return {
    teamName: required(form.teamName, 'Team name'),
    competition: required(form.competition, 'Competition name'),
    institution: required(form.institution, 'Institution or school'),
    leaderFirstName: required(form.leaderFirstName, 'Team leader first name'),
    leaderLastName: required(form.leaderLastName, 'Team leader last name'),
    leaderEmail: validEmail(form.leaderEmail, 'Team leader email'),
    leaderContactNumber: validPhone(form.leaderContactNumber, 'Team leader contact number'),
    members: memberErrors,
  };
}

export function hasValidationErrors(errors) {
  return Object.entries(errors).some(([key, value]) => {
    if (key === 'members') {
      return Object.values(value).some((member) => Object.values(member).some(Boolean));
    }
    return Boolean(value);
  });
}
