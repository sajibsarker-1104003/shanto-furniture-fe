export const checkTabShowConditions = (
  enterprise: Boolean,
  project: Boolean,
  general: Boolean
): boolean => {
  if ((enterprise && project) || general) {
    return true;
  } else if (enterprise && project && !general) {
    return true;
  } else if (!enterprise && !project && general) {
    return true;
  } else {
    return false;
  }
};

export const checkEnterpriseTabShowConditions = (
  enterprise: Boolean,
  general: Boolean
): boolean => {
  if (enterprise || general) {
    return true;
  } else if (enterprise && !general) {
    return true;
  } else if (!enterprise && general) {
    return true;
  } else {
    return false;
  }
};

export const checkProjectTabShowConditions = (project: Boolean, general: Boolean): boolean => {
  if (project || general) {
    return true;
  } else if (project && !general) {
    return true;
  } else if (!project && general) {
    return true;
  } else {
    return false;
  }
};
